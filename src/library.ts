import { createContext, useSyncExternalStore } from 'react';
import { FileUtils, PluginManager } from 'sn-plugin-lib';

// Favourite and recently used patterns.
//
// The plugin library can't write to files, only create, list and delete them. So
// each saved item is an empty folder whose name holds the information.

const RECENT_LIMIT = 4;

type Library = { favourites: string[]; recent: string[] };
let library: Library = { favourites: [], recent: [] };
const listeners = new Set<() => void>();

function update(next: Partial<Library>) {
    library = { ...library, ...next };
    listeners.forEach(listener => listener());
}

const folder = async (name: string) => `${await PluginManager.getPluginDirPath()}/saved/${name}`;

// The names of the folders inside `name`; none if it doesn't exist yet.
async function read(name: string): Promise<string[]> {
    const path = await folder(name);
    if (!(await FileUtils.exists(path))) {
        return [];
    }
    // The library's types say strings, but it returns objects with a path.
    const entries = ((await FileUtils.listFiles(path)) ?? []) as unknown as { path: string }[];
    return entries.map(entry => entry.path.split('/').pop()!);
}

// Saving is a convenience, so a failure is logged and otherwise ignored.
const attempt = (task: () => Promise<void>) => task().catch(error => console.warn('library', error));

let loaded: Promise<void> | undefined;

export function loadLibrary() {
    loaded ??= attempt(async () => {
        const favourites = await read('favourites');
        // Recent entries are named "position_id", newest first.
        const recent = (await read('recent'))
            .map(name => name.split('_'))
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([, id]) => id);
        update({ favourites, recent });
    });
    return loaded;
}

export function toggleFavourite(id: string) {
    return attempt(async () => {
        await loadLibrary();
        const add = !library.favourites.includes(id);
        update({
            favourites: add ? [...library.favourites, id] : library.favourites.filter(f => f !== id),
        });
        const path = await folder(`favourites/${id}`);
        await (add ? FileUtils.makeDir(path) : FileUtils.deleteDir(path));
    });
}

export function markUsed(id: string) {
    return attempt(async () => {
        await loadLibrary();
        const recent = [id, ...library.recent.filter(r => r !== id)].slice(0, RECENT_LIMIT);
        update({ recent });
        await FileUtils.deleteDir(await folder('recent'));
        for (const [i, used] of recent.entries()) {
            await FileUtils.makeDir(await folder(`recent/${i}_${used}`));
        }
    });
}

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

// Redraws the component whenever the favourites or recents change.
export const useLibrary = () => useSyncExternalStore(subscribe, () => library);

// The id of the pattern whose screen is open.
export const PatternId = createContext('');
