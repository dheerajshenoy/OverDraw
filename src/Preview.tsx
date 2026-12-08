import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Pattern, PenOptions, Point } from './pattern';
import { simplify } from './simplify';

// React Native has no line element, so draw a thin View and rotate it.
function Line({ from, to, thickness, color }: {
    from: Point;
    to: Point;
    thickness: number;
    color: string;
}) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const angle = Math.atan2(to.y - from.y, to.x - from.x);

    return (
        <View
            style={[styles.line, {
                width: length,
                height: thickness,
                backgroundColor: color,
                // Rotation is around the centre, so position by the midpoint.
                left: (from.x + to.x) / 2 - length / 2,
                top: (from.y + to.y) / 2 - thickness / 2,
                transform: [{ rotate: `${angle}rad` }],
            }]}
        />
    );
}

// memo: redraw only when the pattern or pen changes, not on every screen update.
export const Preview = React.memo(function Preview({ pattern, pen }: { pattern: Pattern; pen: PenOptions }) {
    // Edges already drawn, so shared edges don't become two Views.
    const drawn = new Set<string>();

    // Rough on-screen equivalents.
    const thickness = pen.penWidth / 200;
    const gray = pen.penColor.toString(16).padStart(2, '0');
    const color = `#${gray}${gray}${gray}`;

    const screen = useWindowDimensions();
    // Fit within 80% of the screen's width and 45% of its height.
    const scale = Math.min(
        (screen.width * 0.8) / pattern.width,
        (screen.height * 0.45) / pattern.height,
    );

    return (
        <View style={[styles.page, { width: pattern.width * scale, height: pattern.height * scale }]}>
            {pattern.shapes.map((full, s) => {
                // The preview is small, so drop points that move a line less than 0.3 screen units.
                const shape = simplify(full, 0.3 / scale);
                if (!Array.isArray(shape)) {
                    // A square with fully rounded corners is a circle.
                    const radius = shape.radius * scale;
                    return (
                        <View
                            key={s}
                            style={[styles.line, {
                                left: shape.centre.x * scale - radius,
                                top: shape.centre.y * scale - radius,
                                width: radius * 2,
                                height: radius * 2,
                                borderRadius: radius,
                                borderWidth: thickness,
                                borderColor: color,
                            }]}
                        />
                    );
                }
                return shape.map((point, i) => {
                    const next = shape[(i + 1) % shape.length];
                    const edge = [`${point.x},${point.y}`, `${next.x},${next.y}`].sort().join(' ');
                    if (drawn.has(edge)) {
                        return null;
                    }
                    drawn.add(edge);
                    return (
                        <Line
                            key={`${s}-${i}`}
                            thickness={thickness}
                            color={color}
                            from={{ x: point.x * scale, y: point.y * scale }}
                            to={{ x: next.x * scale, y: next.y * scale }}
                        />
                    );
                });
            })}
        </View>
    );
});

const styles = StyleSheet.create({
    page: {
        backgroundColor: '#ffffff',
        // An outline, unlike a border, doesn't shift the children.
        outlineWidth: 1,
        outlineColor: '#000000',
    },
    line: {
        position: 'absolute',
    },
});
