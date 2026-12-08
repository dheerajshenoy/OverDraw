import React, { useRef, useState } from 'react';
import { StatusBar, StyleSheet, Text, View, Pressable, ScrollView, TextInput } from 'react-native';
import { PluginManager } from 'sn-plugin-lib';
import { TruchetScreen } from './src/TruchetScreen';
import { VoronoiScreen } from './src/VoronoiScreen';
import { HexScreen } from './src/HexScreen';
import { MazeScreen } from './src/MazeScreen';
import { CatalogScreen } from './src/CatalogScreen';
import { CATALOG, CATEGORIES, Category } from './src/catalog';
import { withFeedback } from './src/styles';

// Patterns with their own screen. Simpler ones are listed in src/catalog.ts.
const PATTERNS = [
    { id: 'truchet', title: 'Truchet Tiles', description: 'Random triangles and arcs', category: 'Tilings' as Category, Screen: TruchetScreen },
    { id: 'voronoi', title: 'Voronoi Cells', description: 'Random irregular cells', category: 'Tilings' as Category, Screen: VoronoiScreen },
    { id: 'hex', title: 'Hexagonal Grid', description: 'Evenly tiled hexagons', category: 'Tilings' as Category, Screen: HexScreen },
    { id: 'maze', title: 'Maze', description: 'A random maze to solve', category: 'Freeform' as Category, Screen: MazeScreen },
    ...CATALOG.map(entry => ({
        id: entry.id,
        title: entry.title,
        description: entry.description,
        category: entry.category,
        Screen: ({ onBack }: { onBack: () => void }) => <CatalogScreen entry={entry} onBack={onBack} />,
    })),
];

function App(): React.JSX.Element {
    // null means the card list is showing.
    const [openId, setOpenId] = useState<string | null>(null);
    const open = PATTERNS.find(p => p.id === openId);
    // How far the card list is scrolled. The list is removed while a pattern is open.
    const scrollY = useRef(0);
    const [query, setQuery] = useState('');
    // Match the name, description or category, ignoring case.
    const wanted = query.trim().toLowerCase();
    const found = PATTERNS.filter(p =>
        `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(wanted),
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
            <Text style={styles.header}>OverDraw</Text>
            <Pressable style={withFeedback(styles.closeButton)} onPress={() => PluginManager.closePluginView()}>
                <Text style={styles.closeText}>✕</Text>
            </Pressable>

            {open ? (
                <open.Screen onBack={() => setOpenId(null)} />
            ) : (
                <>
                    <TextInput
                        style={styles.search}
                        value={query}
                        onChangeText={text => {
                            setQuery(text);
                            scrollY.current = 0;
                        }}
                        placeholder="Search patterns"
                        placeholderTextColor="#666666"
                        autoCorrect={false}
                    />
                    <ScrollView
                        contentContainerStyle={styles.cards}
                        contentOffset={{ x: 0, y: scrollY.current }}
                        onScroll={event => { scrollY.current = event.nativeEvent.contentOffset.y; }}
                        scrollEventThrottle={16}
                        // Lets a card be tapped while the keyboard is open.
                        keyboardShouldPersistTaps="handled">
                        {found.length === 0 && <Text style={styles.cardText}>No patterns found</Text>}
                        {CATEGORIES.filter(category => found.some(p => p.category === category)).map(category => (
                            <React.Fragment key={category}>
                                <Text style={styles.category}>{category}</Text>
                                {found.filter(p => p.category === category).map(p => (
                                    <Pressable key={p.id} style={withFeedback(styles.card)} onPress={() => setOpenId(p.id)}>
                                        <Text style={styles.cardTitle}>{p.title}</Text>
                                        <Text style={styles.cardText}>{p.description}</Text>
                                    </Pressable>
                                ))}
                            </React.Fragment>
                        ))}
                    </ScrollView>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 90, // leaves room for the header
        backgroundColor: '#ffffff',
    },
    header: {
        position: 'absolute',
        top: 24,
        left: 32,
        fontSize: 32,
        fontWeight: '700',
        color: '#000000',
    },
    closeButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        padding: 20,
    },
    closeText: { fontSize: 32, fontWeight: '600', color: '#000000' },
    search: {
        marginHorizontal: 32,
        marginBottom: 24,
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderWidth: 2,
        borderRadius: 12,
        fontSize: 24,
        color: '#000000',
    },
    cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 24, paddingHorizontal: 32, paddingBottom: 32 },
    category: { width: '100%', fontSize: 28, fontWeight: '700', color: '#000000' },
    card: { width: '48%', padding: 24, gap: 12, borderWidth: 2, borderRadius: 16 },
    cardTitle: { fontSize: 32, fontWeight: '600', color: '#000000' },
    cardText: { fontSize: 24, color: '#000000' },
});

export default App;
