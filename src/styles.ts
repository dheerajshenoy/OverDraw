import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    screen: { alignItems: 'center', gap: 24, paddingHorizontal: 32, paddingBottom: 32 },
    back: { alignSelf: 'flex-start' },
    row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 24 },
    button: { paddingHorizontal: 32, paddingVertical: 20, borderRadius: 12, borderWidth: 2 },
    active: { backgroundColor: '#000000' },
    text: { fontSize: 24, color: '#000000' },
    activeText: { fontSize: 24, color: '#ffffff' },
    section: { alignSelf: 'stretch', alignItems: 'center', gap: 24, padding: 24, borderWidth: 1, borderRadius: 12 },
    checkbox: { width: 40, height: 40, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
    disabled: { opacity: 0.3 },
});
