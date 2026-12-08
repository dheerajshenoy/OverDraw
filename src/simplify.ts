import type { Point, Shape } from './shapes';

// Distance from `p` to the straight segment between `a` and `b`.
function distance(p: Point, a: Point, b: Point) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// Drops points that stray less than `tolerance` from the line without them
// (Ramer-Douglas-Peucker). Keeps the first and last points.
function thin(path: Point[], tolerance: number): Point[] {
    const keep = new Set([0, path.length - 1]);
    const spans = [[0, path.length - 1]];
    while (spans.length > 0) {
        const [start, end] = spans.pop()!;
        let worst = tolerance;
        let index = -1;
        for (let i = start + 1; i < end; i++) {
            const d = distance(path[i], path[start], path[end]);
            if (d > worst) {
                worst = d;
                index = i;
            }
        }
        // That point matters, so keep it and check both halves.
        if (index >= 0) {
            keep.add(index);
            spans.push([start, index], [index, end]);
        }
    }
    return path.filter((_, i) => keep.has(i));
}

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export function simplify(shape: Shape, tolerance: number): Shape {
    if (!Array.isArray(shape) || shape.length < 4) {
        return shape;
    }
    const n = shape.length;
    // An open curve is stored there and back: thin one way, then mirror it again.
    if (n % 2 === 0 && shape.every((p, i) => i === 0 || same(p, shape[n - i]))) {
        const path = thin(shape.slice(0, n / 2 + 1), tolerance);
        return [...path, ...path.slice(1, -1).reverse()];
    }
    const ring = thin([...shape, shape[0]], tolerance).slice(0, -1);
    // Never flatten a small polygon into a line.
    return ring.length >= 3 ? ring : shape;
}
