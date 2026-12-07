import React, { useState } from 'react';
import {
    StatusBar,
    StyleSheet,
    Text,
    useColorScheme,
    View,
    Pressable,
} from 'react-native';
import { PluginManager } from 'sn-plugin-lib';
import { generateTruchetTiles, insertPattern, Pattern } from './src/pattern';
import { Preview } from './src/Preview';

function App(): React.JSX.Element {
    const isDarkMode = useColorScheme() === 'dark';

    const [message, setMessage] = useState('');

    const [pattern, setPattern] = useState<Pattern | null>(null);
    const [busy, setBusy] = useState(false);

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

    const generatePattern = () => run(async () => {
        setPattern(await generateTruchetTiles());
    });

    const applyPattern = () => run(async () => {
        await insertPattern(pattern!);
        PluginManager.closePluginView();
    });

    const handleClose = () => {
        PluginManager.closePluginView();
    };

    return (
        <View style={styles.container}>
            <Pressable style={styles.closeButton} onPress={handleClose}>
                <Text style={[styles.closeText, { color: isDarkMode ? '#ffffff' : '#000000' }]}>✕</Text>
            </Pressable>
            <StatusBar
                barStyle={isDarkMode ? 'light-content' : 'dark-content'}
                backgroundColor={isDarkMode ? '#000000' : '#ffffff'}
            />

            {pattern && <Preview pattern={pattern} />}

            <View style={styles.btnContainer}>
                <Pressable style={styles.button} onPress={generatePattern} disabled={busy}>
                    <Text style={styles.buttonText}>Generate Pattern</Text>
                </Pressable>
                <Pressable
                    style={[styles.button, (!pattern || busy) && styles.disabled]}
                    onPress={applyPattern}
                    disabled={!pattern || busy}>
                    <Text style={styles.buttonText}>Apply Pattern</Text>
                </Pressable>
            </View>

            <Text selectable style={styles.message}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },

    closeButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
    },

    closeText: {
        fontSize: 18,
        fontWeight: '600',
    },

    message: {
        marginTop: 20,
        paddingHorizontal: 20,
        fontSize: 16,
        color: '#000000',
        textAlign: 'center',
    },

    button: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
    },

    buttonText: {
        color: '#000000',
    },

    disabled: {
        opacity: 0.3,
    },

    btnContainer: {
        flexDirection: 'row',
        gap: 20,
        marginTop: 20,
    },
});

export default App;
