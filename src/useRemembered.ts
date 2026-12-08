import { useState } from 'react';

// Lives outside any component, so it survives when a screen is closed.
const remembered = new Map<string, unknown>();

// Like useState, but the value is restored the next time a screen asks for `key`.
export function useRemembered<T>(key: string, initial: T) {
    const [value, setValue] = useState<T>(() =>
        remembered.has(key) ? (remembered.get(key) as T) : initial,
    );
    const set = (next: T) => {
        remembered.set(key, next);
        setValue(next);
    };
    return [value, set] as const;
}
