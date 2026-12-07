import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, View, Pressable } from 'react-native';
import { PluginManager } from 'sn-plugin-lib';
import { TruchetScreen } from './src/TruchetScreen';
import { VoronoiScreen } from './src/VoronoiScreen';
import { HexScreen } from './src/HexScreen';
import { MazeScreen } from './src/MazeScreen';

// Add an entry here for each new pattern.
const PATTERNS = [
    { id: 'truchet', title: 'Truchet Tiles', description: 'Random triangles and arcs', Screen: TruchetScreen },
    { id: 'voronoi', title: 'Voronoi Cells', description: 'Random irregular cells', Screen: VoronoiScreen },
    { id: 'hex', title: 'Hexagonal Grid', description: 'Evenly tiled hexagons', Screen: HexScreen },
    { id: 'maze', title: 'Maze', description: 'A random maze to solve', Screen: MazeScreen },
];

function App(): React.JSX.Element {
    // null means the card list is showing.
    const [openId, setOpenId] = useState<string | null>(null);
    const open = PATTERNS.find(p => p.id === openId);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
            <Pressable style={styles.closeButton} onPress={() => PluginManager.closePluginView()}>
                <Text style={styles.closeText}>✕</Text>
            </Pressable>

            {open ? (
                <open.Screen onBack={() => setOpenId(null)} />
            ) : (
                <View style={styles.cards}>
                    {PATTERNS.map(p => (
                        <Pressable key={p.id} style={styles.card} onPress={() => setOpenId(p.id)}>
                            <Text style={styles.cardTitle}>{p.title}</Text>
                            <Text style={styles.cardText}>{p.description}</Text>
                        </Pressable>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 90, // leaves room for the close button
        backgroundColor: '#ffffff',
    },
    closeButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        padding: 20,
    },
    closeText: { fontSize: 32, fontWeight: '600', color: '#000000' },
    cards: { gap: 24, paddingHorizontal: 32 },
    card: { padding: 32, gap: 12, borderWidth: 2, borderRadius: 16 },
    cardTitle: { fontSize: 32, fontWeight: '600', color: '#000000' },
    cardText: { fontSize: 24, color: '#000000' },
});

export default App;
