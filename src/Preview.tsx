import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Pattern, Point } from './pattern';

// React Native has no line element, so draw a thin View and rotate it.
function Line({ from, to }: { from: Point; to: Point }) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const angle = Math.atan2(to.y - from.y, to.x - from.x);

    return (
        <View
            style={[styles.line, {
                width: length,
                // Rotation is around the centre, so position by the midpoint.
                left: (from.x + to.x) / 2 - length / 2,
                top: (from.y + to.y) / 2,
                transform: [{ rotate: `${angle}rad` }],
            }]}
        />
    );
}

export function Preview({ pattern }: { pattern: Pattern }) {
    const screen = useWindowDimensions();
    // Fit within 80% of the screen's width and 45% of its height.
    const scale = Math.min(
        (screen.width * 0.8) / pattern.width,
        (screen.height * 0.45) / pattern.height,
    );

    return (
        <View style={[styles.page, { width: pattern.width * scale, height: pattern.height * scale }]}>
            {pattern.triangles.map((triangle, t) =>
                triangle.map((point, i) => {
                    const next = triangle[(i + 1) % triangle.length];
                    return (
                        <Line
                            key={`${t}-${i}`}
                            from={{ x: point.x * scale, y: point.y * scale }}
                            to={{ x: next.x * scale, y: next.y * scale }}
                        />
                    );
                }),
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        backgroundColor: '#ffffff',
        // An outline, unlike a border, doesn't shift the children.
        outlineWidth: 1,
        outlineColor: '#000000',
    },
    line: {
        position: 'absolute',
        height: 1,
        backgroundColor: '#000000',
    },
});
