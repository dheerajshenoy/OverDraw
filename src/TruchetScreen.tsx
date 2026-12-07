import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PluginManager } from 'sn-plugin-lib';
import { generateTruchetTiles, insertPattern, Pattern, TruchetOptions } from './pattern';
import { Preview } from './Preview';

const SHAPES: { label: string; value: TruchetOptions['shapes'] }[] = [
    { label: 'Triangles', value: 'triangles' },
    { label: 'Arcs', value: 'arcs' },
    { label: 'Mixed', value: 'mixed' },
];

const SIZES = [
    { label: 'Small', value: 100 },
    { label: 'Medium', value: 200 },
    { label: 'Large', value: 300 },
];

// A row of buttons where exactly one is selected.
function Choice<T>({ title, items, selected, onSelect }: {
    title: string;
    items: { label: string; value: T }[];
    selected: T;
    onSelect: (value: T) => void;
}) {
    return (
        <View style={styles.row}>
            <Text style={styles.text}>{title}</Text>
            {items.map(item => {
                const active = item.value === selected;
                return (
                    <Pressable
                        key={item.label}
                        style={[styles.button, active && styles.active]}
                        onPress={() => onSelect(item.value)}>
                        <Text style={active ? styles.activeText : styles.text}>{item.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

export function TruchetScreen({ onBack }: { onBack: () => void }) {
    const [options, setOptions] = useState<TruchetOptions>({ shapes: 'mixed', tileSize: 200 });
    const [pattern, setPattern] = useState<Pattern | null>(null);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);

    // Changing an option discards the preview, so Apply never inserts an outdated one.
    const changeOptions = (change: Partial<TruchetOptions>) => {
        if (busy) {
            return;
        }
        setOptions({ ...options, ...change });
        setPattern(null);
    };

    // Shared by both buttons: blocks double taps and shows errors on screen.
    const run = async (task: () => Promise<void>) => {
        setBusy(true);
        setMessage('Working...');
        try {
            await task();
            setMessage('');
        } catch (error) {
            console.error(error);
            setMessage(String(error));
        } finally {
            setBusy(false);
        }
    };

    const generate = () => run(async () => {
        setPattern(await generateTruchetTiles(options));
    });

    const apply = () => run(async () => {
        await insertPattern(pattern!);
        PluginManager.closePluginView();
    });

    return (
        <View style={styles.screen}>
            <Pressable style={[styles.button, styles.back]} onPress={onBack} disabled={busy}>
                <Text style={styles.text}>← Back</Text>
            </Pressable>

            <Choice
                title="Shapes"
                items={SHAPES}
                selected={options.shapes}
                onSelect={shapes => changeOptions({ shapes })}
            />
            <Choice
                title="Tile size"
                items={SIZES}
                selected={options.tileSize}
                onSelect={tileSize => changeOptions({ tileSize })}
            />

            {pattern && <Preview pattern={pattern} />}

            <View style={styles.row}>
                <Pressable style={styles.button} onPress={generate} disabled={busy}>
                    <Text style={styles.text}>Generate Pattern</Text>
                </Pressable>
                <Pressable
                    style={[styles.button, (!pattern || busy) && styles.disabled]}
                    onPress={apply}
                    disabled={!pattern || busy}>
                    <Text style={styles.text}>Apply Pattern</Text>
                </Pressable>
            </View>

            <Text selectable style={styles.text}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { alignItems: 'center', gap: 32, paddingHorizontal: 32 },
    back: { alignSelf: 'flex-start' },
    row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 24 },
    button: { paddingHorizontal: 32, paddingVertical: 20, borderRadius: 12, borderWidth: 2 },
    active: { backgroundColor: '#000000' },
    text: { fontSize: 24, color: '#000000' },
    activeText: { fontSize: 24, color: '#ffffff' },
    disabled: { opacity: 0.3 },
});
