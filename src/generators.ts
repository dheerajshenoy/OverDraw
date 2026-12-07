import type { Circle, Point, Shape } from './shapes';

const random = (min: number, max: number) => min + Math.random() * (max - min);
const point = (x: number, y: number): Point => ({ x: Math.round(x), y: Math.round(y) });
const circle = (x: number, y: number, radius: number): Circle => ({
    centre: point(x, y),
    radius: Math.round(radius),
});

// Trims a line to the page (Liang-Barsky). Returns null if it misses the page.
function clipLine(a: Point, b: Point, width: number, height: number): Point[] | null {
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
function lineThrough(x: number, y: number, angle: number, width: number, height: number) {
    const far = width + height;
    const dx = Math.cos(angle) * far;
    const dy = Math.sin(angle) * far;
    return clipLine({ x: x - dx, y: y - dy }, { x: x + dx, y: y + dy }, width, height);
}

const keep = (lines: (Point[] | null)[]) => lines.filter((l): l is Point[] => l !== null);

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

// Builds rings outwards from the centre, each repeating one motif `symmetry` times.
export function mandala(width: number, height: number, symmetry: number): Shape[] {
    const cx = width / 2;
    const cy = height / 2;
    const max = Math.min(width, height) / 2 - 10;
    const step = (2 * Math.PI) / symmetry;
    const polar = (r: number, angle: number) =>
        point(cx + r * Math.cos(angle), cy + r * Math.sin(angle));

    // A pointed leaf from radius `inner` to `outer`, widest in the middle.
    const petal = (inner: number, outer: number, angle: number, spread: number): Point[] => {
        const side = (sign: number) =>
            Array.from({ length: 9 }, (_, i) => {
                const t = i / 8;
                return polar(inner + (outer - inner) * t, angle + sign * spread * Math.sin(Math.PI * t));
            });
        return [...side(1), ...side(-1).slice(1, -1).reverse()];
    };

    // Each motif fills the band between two radii at one angle.
    const motifs: ((inner: number, outer: number, angle: number) => Shape[])[] = [
        // Petal with a smaller petal inside.
        (inner, outer, angle) => [
            petal(inner, outer, angle, step / 2),
            petal(inner + (outer - inner) * 0.2, outer - (outer - inner) * 0.2, angle, step / 4),
        ],
        // Pointed tooth.
        (inner, outer, angle) => [
            [polar(inner, angle - step / 2), polar(outer, angle), polar(inner, angle + step / 2)],
        ],
        // Diamond.
        (inner, outer, angle) => {
            const middle = (inner + outer) / 2;
            return [[
                polar(inner, angle), polar(middle, angle + step / 3),
                polar(outer, angle), polar(middle, angle - step / 3),
            ]];
        },
        // Scallop: a rounded arch, traced there and back so it stays open.
        (inner, outer, angle) => {
            const arch = Array.from({ length: 13 }, (_, i) => {
                const t = i / 12;
                return polar(inner + (outer - inner) * Math.sin(Math.PI * t), angle + (t - 0.5) * step);
            });
            return [[...arch, ...arch.slice(1, -1).reverse()]];
        },
        // Bead, small enough not to touch its neighbours.
        (inner, outer, angle) => {
            const middle = (inner + outer) / 2;
            const centre = polar(middle, angle);
            const radius = Math.min((outer - inner) / 2, middle * Math.sin(step / 2)) * 0.9;
            return [circle(centre.x, centre.y, radius), circle(centre.x, centre.y, radius / 2)];
        },
    ];

    const shapes: Shape[] = [circle(cx, cy, max * 0.05), circle(cx, cy, max * 0.12)];
    const bands = [0.12, 0.34, 0.52, 0.68, 0.84, 1];
    let previous = -1;

    for (let band = 0; band < bands.length - 1; band++) {
        const inner = max * bands[band];
        const outer = max * bands[band + 1];
        // Never use the same motif twice in a row.
        let choice = Math.floor(random(0, previous < 0 ? motifs.length : motifs.length - 1));
        if (previous >= 0 && choice >= previous) {
            choice++;
        }
        previous = choice;
        // Offset every other ring so motifs sit between the ones below.
        const offset = band % 2 ? step / 2 : 0;
        for (let i = 0; i < symmetry; i++) {
            shapes.push(...motifs[choice](inner, outer, i * step + offset));
        }
        shapes.push(circle(cx, cy, outer));
    }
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

    for (let i = 0; i < count; i++) {
        let x = random(0, width - 1);
        let y = random(0, height - 1);
        const path = [point(x, y)];
        for (let step = 0; step < 20; step++) {
            const angle = angleAt(x, y);
            x += Math.cos(angle) * 30;
            y += Math.sin(angle) * 30;
            if (x < 0 || y < 0 || x > width - 1 || y > height - 1) {
                break;
            }
            path.push(point(x, y));
        }
        if (path.length > 1) {
            // Go there and back, so one closed polygon looks like one open curve.
            curves.push([...path, ...path.slice(1, -1).reverse()]);
        }
    }
    return curves;
}
