import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Progress } from './pattern';
import { styles } from './styles';

export function ProgressBar({ progress }: { progress: Progress }) {
    return (
        <View style={bar.container} accessibilityRole="progressbar">
            <View style={bar.track}>
                <View style={[bar.fill, { width: `${Math.round(progress.done * 100)}%` }]} />
            </View>
            <Text style={styles.text}>{progress.label}</Text>
        </View>
    );
}

const bar = StyleSheet.create({
    container: { alignSelf: 'stretch', alignItems: 'center', gap: 12 },
    track: { alignSelf: 'stretch', height: 28, borderWidth: 2, borderRadius: 8, overflow: 'hidden' },
    fill: { height: '100%', backgroundColor: '#000000' },
});
