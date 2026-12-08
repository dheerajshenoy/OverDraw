import { PluginCommAPI, PluginFileAPI, PluginManager } from 'sn-plugin-lib';

export type ApiResponse<T> =
    | { success: boolean; result?: T; error?: { code: number; message: string } }
    | null
    | undefined;

async function ensurePermission(permission: string, reason: string) {
    if ((await PluginManager.hasPermission(permission)) === 1) {
        return;
    }
    const result = await PluginManager.requestPermission(permission, reason);
    if (result !== 1 && result !== 2) {
        throw new Error('Permission denied: ' + permission);
    }
}

// Permissions only need checking once each time the plugin runs.
let permitted = false;

export async function getCurrentPage() {
    if (!permitted) {
        await ensurePermission('plugin.permission.FILE:READ', 'Read access is required to get the current page size.');
        await ensurePermission('plugin.permission.FILE:WRITE', 'Write access is required to insert the pattern.');
        permitted = true;
    }

    const path = (await PluginCommAPI.getCurrentFilePath()) as ApiResponse<string>;
    if (!path?.success) {
        throw new Error('path: ' + JSON.stringify(path));
    }

    const page = (await PluginCommAPI.getCurrentPageNum()) as ApiResponse<number>;
    if (!page?.success) {
        throw new Error('page: ' + JSON.stringify(page));
    }

    const res = (await PluginFileAPI.getPageSize(path.result!, page.result!)) as ApiResponse<{
        width: number;
        height: number;
    }>;
    if (!res?.success || !res.result) {
        throw new Error(`size(${path.result}, ${page.result}): ${JSON.stringify(res)}`);
    }
    return { path: path.result!, page: page.result!, ...res.result };
}
