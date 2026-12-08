import { steps } from './curves';
import type { Circle, Point, Shape } from './shapes';

export const random = (min: number, max: number) => min + Math.random() * (max - min);
export const point = (x: number, y: number): Point => ({ x: Math.round(x), y: Math.round(y) });
export const circle = (x: number, y: number, radius: number): Circle => ({
    centre: point(x, y),
    radius: Math.round(radius),
});

// Trims a line to the page (Liang-Barsky). Returns null if it misses the page.
export function clipLine(a: Point, b: Point, width: number, height: number): Point[] | null {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    let start = 0;
    let end = 1;
    const edges = [[-dx, a.x], [dx, width - 1 - a.x], [-dy, a.y], [dy, height - 1 - a.y]];

    for (const [p, q] of edges) {
        if (p === 0) {
            if (q < 0) {
                return null;
            }
        } else if (p < 0) {
            start = Math.max(start, q / p);
        } else {
            end = Math.min(end, q / p);
        }
    }
    if (start >= end) {
        return null;
    }
    return [
        point(a.x + start * dx, a.y + start * dy),
        point(a.x + end * dx, a.y + end * dy),
    ];
}

// A long line through (x, y) at `angle`, trimmed to the page.
export function lineThrough(x: number, y: number, angle: number, width: number, height: number) {
    const far = width + height;
    const dx = Math.cos(angle) * far;
    const dy = Math.sin(angle) * far;
    return clipLine({ x: x - dx, y: y - dy }, { x: x + dx, y: y + dy }, width, height);
}

export const keep = (lines: (Point[] | null)[]) => lines.filter((l): l is Point[] => l !== null);

export function dotGrid(width: number, height: number, spacing: number): Shape[] {
    const dots: Shape[] = [];
    for (let y = spacing / 2; y < height; y += spacing) {
        for (let x = spacing / 2; x < width; x += spacing) {
            dots.push(circle(x, y, 4));
        }
    }
    return dots;
}

export function isometricGrid(width: number, height: number, spacing: number): Shape[] {
    const lines: (Point[] | null)[] = [];
    const reach = width + height;
    // Three families of parallel lines, 60 degrees apart.
    for (const angle of [Math.PI / 2, Math.PI / 6, -Math.PI / 6]) {
        // Step sideways, at right angles to the lines.
        const nx = -Math.sin(angle);
        const ny = Math.cos(angle);
        for (let d = -Math.floor(reach / spacing) * spacing; d <= reach; d += spacing) {
            lines.push(lineThrough(nx * d, ny * d, angle, width, height));
        }
    }
    return keep(lines);
}

export function concentricCircles(width: number, height: number, gap: number): Shape[] {
    const rings: Shape[] = [];
    for (let i = 0; i < 6; i++) {
        const x = random(width * 0.15, width * 0.85);
        const y = random(height * 0.15, height * 0.85);
        // The largest ring stops at the nearest page edge.
        const max = Math.min(x, y, width - 1 - x, height - 1 - y);
        for (let r = gap; r <= max; r += gap) {
            rings.push(circle(x, y, r));
        }
    }
    return rings;
}

export function perspectiveGrid(width: number, height: number, points: number): Shape[] {
    const horizon = height / 2;
    const vanishing = points === 1 ? [width / 2] : [0, width - 1];
    const lines: (Point[] | null)[] = [lineThrough(0, horizon, 0, width, height)];

    for (const x of vanishing) {
        for (let degrees = 15; degrees < 180; degrees += 15) {
            lines.push(lineThrough(x, horizon, (degrees * Math.PI) / 180, width, height));
        }
    }
    return keep(lines);
}

export function randomChords(width: number, height: number, count: number): Shape[] {
    return keep(Array.from({ length: count }, () =>
        lineThrough(random(0, width), random(0, height), random(0, Math.PI), width, height),
    ));
}

// Tries random spots and grows each circle until it touches an edge or another circle.
export function circlePacking(width: number, height: number, count: number): Shape[] {
    const circles: Circle[] = [];
    for (let attempt = 0; attempt < count * 50 && circles.length < count; attempt++) {
        const x = random(0, width);
        const y = random(0, height);
        let radius = Math.min(x, y, width - 1 - x, height - 1 - y, 200);
        for (const c of circles) {
            radius = Math.min(radius, Math.hypot(x - c.centre.x, y - c.centre.y) - c.radius);
        }
        if (radius >= 20) {
            // Shrink slightly so rounding can't make neighbours overlap.
            circles.push(circle(x, y, radius - 2));
        }
    }
    return circles;
}

// Draws one copy of a motif between two radii. `step` is the angle it may fill.
type Motif = (inner: number, outer: number, angle: number, step: number) => Shape[];

// Goes there and back, so one closed polygon looks like one open curve.
export const open = (path: Point[]) => [...path, ...path.slice(1, -1).reverse()];

// A random item, but never the same one as last time.
function picker<T>(items: T[]) {
    let previous: T | undefined;
    return () => {
        const others = items.filter(item => item !== previous);
        previous = others[Math.floor(random(0, others.length))];
        return previous;
    };
}

// The drawing tools and motifs shared by the mandala variants.
function mandalaKit(width: number, height: number) {
    const cx = width / 2;
    const cy = height / 2;
    const max = Math.min(width, height) / 2 - 10;
    const polar = (r: number, angle: number) =>
        point(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
    const ring = (r: number) => circle(cx, cy, r);

    // A pointed leaf from radius `inner` to `outer`, widest in the middle.
    const leaf = (inner: number, outer: number, angle: number, spread: number): Point[] => {
        const count = steps(8);
        const side = (sign: number) =>
            Array.from({ length: count + 1 }, (_, i) => {
                const t = i / count;
                return polar(inner + (outer - inner) * t, angle + sign * spread * Math.sin(Math.PI * t));
            });
        return [...side(1), ...side(-1).slice(1, -1).reverse()];
    };

    // A rounded arch standing on the `inner` radius.
    const arch = (inner: number, outer: number, angle: number, span: number): Point[] => {
        const count = steps(12);
        return open(Array.from({ length: count + 1 }, (_, i) => {
            const t = i / count;
            return polar(inner + (outer - inner) * Math.sin(Math.PI * t), angle + (t - 0.5) * span);
        }));
    };

    // A circle in the middle of the band, small enough not to touch its neighbours.
    const bead = (inner: number, outer: number, angle: number, step: number): Circle => {
        const middle = (inner + outer) / 2;
        const centre = polar(middle, angle);
        const radius = Math.min((outer - inner) / 2, middle * Math.sin(step / 2)) * 0.9;
        return circle(centre.x, centre.y, radius);
    };

    // Petal with a smaller petal inside.
    const petal: Motif = (inner, outer, angle, step) => [
        leaf(inner, outer, angle, step / 2),
        leaf(inner + (outer - inner) * 0.2, outer - (outer - inner) * 0.2, angle, step / 4),
    ];
    // Pointed tooth.
    const tooth: Motif = (inner, outer, angle, step) => [
        [polar(inner, angle - step / 2), polar(outer, angle), polar(inner, angle + step / 2)],
    ];
    const diamond: Motif = (inner, outer, angle, step) => {
        const middle = (inner + outer) / 2;
        return [[
            polar(inner, angle), polar(middle, angle + step / 3),
            polar(outer, angle), polar(middle, angle - step / 3),
        ]];
    };
    const scallop: Motif = (inner, outer, angle, step) => [arch(inner, outer, angle, step)];
    // Two circles, one inside the other.
    const doubleBead: Motif = (inner, outer, angle, step) => {
        const big = bead(inner, outer, angle, step);
        return [big, { ...big, radius: Math.round(big.radius / 2) }];
    };
    // Arches nested inside each other.
    const rainbow: Motif = (inner, outer, angle, step) => [1, 0.65, 0.3].map(size =>
        arch(inner, inner + (outer - inner) * size, angle, step * size),
    );
    // Arches twice as wide as their slot, so neighbours cross each other.
    const weave: Motif = (inner, outer, angle, step) => [arch(inner, outer, angle, step * 2)];
    // An arch filled with spokes.
    const fan: Motif = (inner, outer, angle, step) => [
        arch(inner, outer, angle, step),
        ...[-0.25, 0, 0.25].map(offset => [
            polar(inner, angle),
            // The arch's height at this angle, so the spoke ends on it.
            polar(inner + (outer - inner) * Math.sin(Math.PI * (offset + 0.5)), angle + offset * step),
        ]),
    ];
    // A petal with a centre vein and a dot beside its tip.
    const veined: Motif = (inner, outer, angle, step) => {
        const dot = polar(inner + (outer - inner) * 0.8, angle + step / 2);
        return [
            ...petal(inner, outer, angle, step),
            [polar(inner, angle), polar(outer, angle)],
            circle(dot.x, dot.y, (outer - inner) * 0.06),
        ];
    };
    // Crossing lines.
    const lattice: Motif = (inner, outer, angle, step) => [
        [polar(inner, angle - step / 2), polar(outer, angle + step / 2)],
        [polar(outer, angle - step / 2), polar(inner, angle + step / 2)],
        ...diamond(inner, outer, angle, step),
    ];

    return {
        max, polar, ring, leaf, bead,
        basic: [petal, tooth, diamond, scallop, doubleBead],
        fine: [petal, rainbow, weave, fan, veined, lattice, doubleBead],
    };
}

// Repeats a motif all the way round.
const around = (count: number, offset: number, draw: (angle: number, step: number) => Shape[]) => {
    const step = (2 * Math.PI) / count;
    return Array.from({ length: count }, (_, i) => draw(i * step + offset, step)).flat();
};

// Builds rings outwards from the centre, each repeating one motif `symmetry` times.
export function mandala(width: number, height: number, symmetry: number): Shape[] {
    const { max, ring, basic } = mandalaKit(width, height);
    const next = picker(basic);
    const shapes: Shape[] = [ring(max * 0.05), ring(max * 0.12)];
    const bands = [0.12, 0.34, 0.52, 0.68, 0.84, 1];

    for (let band = 0; band < bands.length - 1; band++) {
        const inner = max * bands[band];
        const outer = max * bands[band + 1];
        const motif = next();
        // Offset every other ring so motifs sit between the ones below.
        const offset = band % 2 ? Math.PI / symmetry : 0;
        shapes.push(...around(symmetry, offset, (angle, step) => motif(inner, outer, angle, step)));
        shapes.push(ring(outer));
    }
    return shapes;
}

// More, finer rings, separated by narrow borders of beads or teeth.
export function laceMandala(width: number, height: number, symmetry: number): Shape[] {
    const { max, ring, fine, basic } = mandalaKit(width, height);
    const [, tooth, diamond, scallop, doubleBead] = basic;
    const nextMain = picker(fine);
    const nextBorder = picker([tooth, diamond, scallop, doubleBead]);
    const shapes: Shape[] = [ring(max * 0.04), ring(max * 0.08)];
    shapes.push(...around(symmetry, 0, (angle, step) => fine[0](max * 0.08, max * 0.22, angle, step)));
    shapes.push(ring(max * 0.22));

    // Each pair is a wide ring of detail followed by a narrow border.
    const radii = [0.22, 0.4, 0.46, 0.64, 0.71, 0.9, 1];
    for (let band = 0; band < radii.length - 1; band++) {
        const inner = max * radii[band];
        const outer = max * radii[band + 1];
        const border = band % 2 === 1;
        const motif = border ? nextBorder() : nextMain();
        // Outer rings are longer, so they fit more repeats. Borders get twice as many.
        const count = symmetry * (radii[band] >= 0.6 ? 2 : 1) * (border ? 2 : 1);
        shapes.push(...around(count, 0, (angle, step) => motif(inner, outer, angle, step)));
        shapes.push(ring(outer));
    }
    return shapes;
}

// Is the point inside the polygon? Counts the edges crossed going rightwards.
function inside(p: Point, polygon: Point[]) {
    let result = false;
    polygon.forEach((a, i) => {
        const b = polygon[(i + 1) % polygon.length];
        if ((a.y > p.y) !== (b.y > p.y) && p.x < a.x + ((p.y - a.y) / (b.y - a.y)) * (b.x - a.x)) {
            result = !result;
        }
    });
    return result;
}

// The parts of a path that are not hidden, as open curves.
function visible(path: Point[], hidden: (p: Point) => boolean): Shape[] {
    const runs: Point[][] = [];
    let run: Point[] | null = null;
    for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        if (hidden({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })) {
            run = null;
        } else if (run) {
            run.push(b);
        } else {
            run = [a, b];
            runs.push(run);
        }
    }
    return runs.map(open);
}

// A flower: layers of petals, each peeking out from behind the one before.
export function lotusMandala(width: number, height: number, symmetry: number): Shape[] {
    const { max, polar, ring, leaf, bead } = mandalaKit(width, height);
    const base = max * 0.16;
    const shapes: Shape[] = [ring(max * 0.05), ring(max * 0.1), ring(base)];
    shapes.push(...around(symmetry * 2, 0, (angle, step) => [bead(max * 0.1, base, angle, step)]));

    // The outline of a petal: wide at the base, pointed at the tip.
    const outline = (tip: number, angle: number, spread: number): Point[] => {
        const count = steps(24);
        const side = (sign: number) =>
            Array.from({ length: count + 1 }, (_, i) => {
                const t = i / count;
                return polar(base + (tip - base) * t, angle + sign * spread * (1 - t ** 3));
            });
        return [...side(1), ...side(-1).reverse().slice(1)];
    };

    // Petals already drawn, which cover anything drawn after them.
    const front: Point[][] = [];
    const centre = polar(0, 0);
    const covered = (p: Point) =>
        Math.hypot(p.x - centre.x, p.y - centre.y) < base + 2 || front.some(petal => inside(p, petal));

    const tips = [0.4, 0.58, 0.78, 1];
    tips.forEach((tip, layer) => {
        const outer = max * tip;
        const offset = (layer % 2) * (Math.PI / symmetry);
        const step = (2 * Math.PI) / symmetry;
        shapes.push(...around(symmetry, offset, angle => [
            ...visible(outline(outer, angle, step / 2), covered),
            // A second line just inside the edge.
            ...visible(outline(outer * 0.94, angle, step * 0.38), covered),
        ]));
        front.push(...Array.from({ length: symmetry }, (_, i) => outline(outer, i * step + offset, step / 2)));

        // Decorate the part that shows beyond the previous layer.
        const from = layer === 0 ? base * 1.3 : max * tips[layer - 1];
        const to = outer * 0.88;
        const length = to - from;
        const fill = Math.floor(random(0, 3));
        shapes.push(...around(symmetry, offset, angle => {
            if (fill === 0) {
                // Veins fanning out from one point.
                return [-0.12, 0, 0.12].map(side =>
                    [polar(from, angle), polar(to - Math.abs(side) * length, angle + side * step)],
                );
            }
            if (fill === 1) {
                // A small petal inside another.
                return [leaf(from, to, angle, step * 0.18), leaf(from, to, angle, step * 0.07)];
            }
            // A column of dots, shrinking towards the tip.
            return [0, 1, 2].map(i =>
                bead(from + (length * i) / 3, from + length * ((i + 1) / 3 - i * 0.07), angle, step),
            );
        }));
    });
    return shapes;
}

// Splits the page in two, then splits each half again, `depth` times.
export function subdivision(width: number, height: number, depth: number): Shape[] {
    const split = (left: number, top: number, right: number, bottom: number, level: number): Shape[] => {
        if (level === 0) {
            return [[point(left, top), point(right, top), point(right, bottom), point(left, bottom)]];
        }
        const t = random(0.3, 0.7);
        // Always cut across the longer side, to avoid thin slivers.
        if (right - left > bottom - top) {
            const x = left + (right - left) * t;
            return [...split(left, top, x, bottom, level - 1), ...split(x, top, right, bottom, level - 1)];
        }
        const y = top + (bottom - top) * t;
        return [...split(left, top, right, y, level - 1), ...split(left, y, right, bottom, level - 1)];
    };
    return split(0, 0, width - 1, height - 1, depth);
}

export function flowField(width: number, height: number, count: number): Shape[] {
    const phase = random(0, 2 * Math.PI);
    const angleAt = (x: number, y: number) =>
        (Math.sin(x / 300 + phase) + Math.cos(y / 300 + phase)) * 1.5;
    const curves: Shape[] = [];

    // Each curve is 600 pixels long; smoother curves take shorter steps.
    const pieces = steps(20);
    const length = 600 / pieces;

    for (let i = 0; i < count; i++) {
        let x = random(0, width - 1);
        let y = random(0, height - 1);
        const path = [point(x, y)];
        for (let step = 0; step < pieces; step++) {
            const angle = angleAt(x, y);
            x += Math.cos(angle) * length;
            y += Math.sin(angle) * length;
            if (x < 0 || y < 0 || x > width - 1 || y > height - 1) {
                break;
            }
            path.push(point(x, y));
        }
        if (path.length > 1) {
            curves.push(open(path));
        }
    }
    return curves;
}
