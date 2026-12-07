import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles, withFeedback } from './styles';

// A row of buttons where exactly one is selected.
export function Choice<T>({ title, items, selected, onSelect }: {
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
                        style={withFeedback(styles.button, active && styles.active)}
                        onPress={() => onSelect(item.value)}>
                        <Text style={active ? styles.activeText : styles.text}>{item.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
