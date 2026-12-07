import type { Point } from './pattern';

// Keeps the part of a convex polygon that is closer to `seed` than to `other`.
function clip(polygon: Point[], seed: Point, other: Point): Point[] {
    // Negative on the seed's side of the halfway line, positive on the other side.
    const side = (p: Point) =>
        (p.x - (seed.x + other.x) / 2) * (other.x - seed.x) +
        (p.y - (seed.y + other.y) / 2) * (other.y - seed.y);

    const result: Point[] = [];
    polygon.forEach((a, i) => {
        const b = polygon[(i + 1) % polygon.length];
        const sa = side(a);
        const sb = side(b);
        if (sa <= 0) {
            result.push(a);
        }
        if (sa * sb < 0) {
            // This edge crosses the line, so add the crossing point.
            const t = sa / (sa - sb);
            result.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
        }
    });
    return result;
}

export function voronoiCells(width: number, height: number, count: number): Point[][] {
    const seeds = Array.from({ length: count }, () => ({
        x: Math.random() * (width - 1),
        y: Math.random() * (height - 1),
    }));

    return seeds.map(seed => {
        // Start with the whole page and cut it down once for every other seed.
        let cell: Point[] = [
            { x: 0, y: 0 },
            { x: width - 1, y: 0 },
            { x: width - 1, y: height - 1 },
            { x: 0, y: height - 1 },
        ];
        for (const other of seeds) {
            if (other !== seed) {
                cell = clip(cell, seed, other);
            }
        }
        return cell.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }));
    });
}
