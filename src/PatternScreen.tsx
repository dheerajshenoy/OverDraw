import React, { useContext, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { PluginManager } from 'sn-plugin-lib';
import { getPageLayers, insertPattern, Pattern, PenOptions, Progress } from './pattern';
import { Choice } from './Choice';
import { Preview } from './Preview';
import { setSmoothness } from './curves';
import { markUsed, PatternId } from './library';
import { ProgressBar } from './ProgressBar';
import { styles, withFeedback } from './styles';
import { useRemembered } from './useRemembered';

// Values are for sn-plugin-lib's Geometry.
const PEN_WIDTHS = [
    { label: 'Thin', value: 200 },
    { label: 'Medium', value: 400 },
    { label: 'Thick', value: 700 },
];

const PEN_COLORS = [
    { label: 'Black', value: 0x00 },
    { label: 'Dark gray', value: 0x9d },
    { label: 'Light gray', value: 0xc9 },
];

// In page pixels.
const MARGINS = [
    { label: 'None', value: 0 },
    { label: 'Small', value: 50 },
    { label: 'Medium', value: 100 },
    { label: 'Large', value: 200 },
];

// Multiplies the number of straight lines in each curve.
const SMOOTHNESS = [
    { label: 'Rough', value: 0.5 },
    { label: 'Medium', value: 1 },
    { label: 'Smooth', value: 2 },
    { label: 'Very smooth', value: 4 },
];

// Everything the pattern screens share: pen options, preview and buttons.
export function PatternScreen({ onBack, options, createPattern, children }: {
    onBack: () => void;
    options: unknown;
    createPattern: (margin: number) => Promise<Pattern>;
    children: React.ReactNode;
}) {
    // Kept apart from the pattern options: changing the pen keeps the same shapes.
    // penType is required by the library but has no visible effect, so it stays fixed.
    const [pen, setPen] = useRemembered<PenOptions>('pen', { penType: 10, penWidth: 200, penColor: 0x00 });
    const [made, setMade] = useState<{ options: unknown; margin: number; smooth: number; pattern: Pattern } | null>(null);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState<Progress | null>(null);
    const patternId = useContext(PatternId);
    const [showPreview, setShowPreview] = useRemembered('showPreview', true);
    const [showSettings, setShowSettings] = useRemembered('showSettings', false);

    const [layers, setLayers] = useState<{ label: string; value: number }[]>([]);
    const [layer, setLayer] = useState<number | null>(null);

    // Load the page's layers once, when the screen opens.
    useEffect(() => {
        getPageLayers()
            .then(found => {
                setLayers(found.map(l => ({ label: l.name, value: l.layerId })));
                // If the current layer can't be used (the background), take the main one.
                setLayer(found.find(l => l.isCurrentLayer)?.layerId ?? 0);
            })
            .catch(error => setMessage(String(error)));
    }, []);

    const [margin, setMargin] = useRemembered('margin', 0);

    const [smooth, setSmooth] = useRemembered('smoothness', 1);

    // A preview made with different options is outdated, so hide it.
    const current = made && made.options === options && made.margin === margin && made.smooth === smooth;
    const pattern = current ? made.pattern : null;

    // With the preview on, you have to see a pattern before applying it.
    const canApply = !busy && (!showPreview || pattern !== null);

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
            setProgress(null);
        }
    };

    const create = () => {
        setSmoothness(smooth);
        return createPattern(margin);
    };

    const generate = () => run(async () => {
        setMade({ options, margin, smooth, pattern: await create() });
    });

    const apply = () => run(async () => {
        // Without a preview there may be nothing generated yet, so make one now.
        await insertPattern(pattern ?? (await create()), pen, layer, setProgress);
        await markUsed(patternId);
        PluginManager.closePluginView();
    });

    return (
        <>
            {/* Outside the ScrollView, so it stays in the top row beside ✕. */}
            <Pressable style={withFeedback(styles.button, styles.back)} onPress={onBack} disabled={busy}>
                <Text style={styles.text}>← Back</Text>
            </Pressable>
            <ScrollView contentContainerStyle={styles.screen}>
                {children}

                <Pressable
                    style={withFeedback(styles.button)}
                    onPress={() => setShowSettings(!showSettings)}
                    accessibilityState={{ expanded: showSettings }}>
                    <Text style={styles.text}>Settings {showSettings ? '▲' : '▼'}</Text>
                </Pressable>
                {showSettings && (
                    <View style={styles.section}>
                        <Choice
                            title="Width"
                            items={PEN_WIDTHS}
                            selected={pen.penWidth}
                            onSelect={penWidth => setPen({ ...pen, penWidth })}
                        />
                        <Choice
                            title="Colour"
                            items={PEN_COLORS}
                            selected={pen.penColor}
                            onSelect={penColor => setPen({ ...pen, penColor })}
                        />
                        <Choice title="Curve smoothness" items={SMOOTHNESS} selected={smooth} onSelect={setSmooth} />
                        <Choice title="Margin" items={MARGINS} selected={margin} onSelect={setMargin} />
                        {layers.length > 0 && (
                            <Choice title="Layer" items={layers} selected={layer} onSelect={setLayer} />
                        )}
                    </View>
                )}

                <Pressable
                    style={withFeedback(styles.row)}
                    onPress={() => setShowPreview(!showPreview)}
                    disabled={busy}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: showPreview }}>
                    <View style={styles.checkbox}>
                        <Text style={styles.text}>{showPreview ? '✓' : ''}</Text>
                    </View>
                    <Text style={styles.text}>Show preview</Text>
                </Pressable>

                {showPreview && pattern && <Preview pattern={pattern} pen={pen} />}

                <View style={styles.row}>
                    {showPreview && (
                        <Pressable style={withFeedback(styles.button)} onPress={generate} disabled={busy}>
                            <Text style={styles.text}>Generate Pattern</Text>
                        </Pressable>
                    )}
                    <Pressable
                        style={withFeedback(styles.button, !canApply && styles.disabled)}
                        onPress={apply}
                        disabled={!canApply}>
                        <Text style={styles.text}>Apply Pattern</Text>
                    </Pressable>
                </View>

                {progress ? (
                    <ProgressBar progress={progress} />
                ) : (
                    <Text selectable style={styles.text}>{message}</Text>
                )}
            </ScrollView>
        </>
    );
}
