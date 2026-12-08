import { PressableStateCallbackType, StyleProp, StyleSheet, ViewStyle } from 'react-native';

// Style for a Pressable: the usual styles, plus a gray fill while it is touched.
export const withFeedback = (...base: StyleProp<ViewStyle>[]) =>
    ({ pressed }: PressableStateCallbackType) => [...base, pressed && styles.pressed];

export const styles = StyleSheet.create({
    screen: { alignItems: 'center', gap: 24, paddingHorizontal: 32, paddingBottom: 32 },
    back: { position: 'absolute', top: 16, left: 32 },
    row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 24 },
    button: { paddingHorizontal: 32, paddingVertical: 20, borderRadius: 12, borderWidth: 2 },
    active: { backgroundColor: '#000000' },
    text: { fontSize: 24, color: '#000000' },
    activeText: { fontSize: 24, color: '#ffffff' },
    section: { alignSelf: 'stretch', alignItems: 'center', gap: 24, padding: 24, borderWidth: 1, borderRadius: 12 },
    pressed: { backgroundColor: '#9d9d9d' },
    checkbox: { width: 40, height: 40, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
    disabled: { opacity: 0.3 },
});
