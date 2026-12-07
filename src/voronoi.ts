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

    return cellsAround(seeds, width, height);
}

// Seeds on a staggered grid give Voronoi cells that are regular hexagons.
export function hexCells(width: number, height: number, size: number): Point[][] {
    const rowHeight = (size * Math.sqrt(3)) / 2;
    const seeds: Point[] = [];
    for (let row = 0; (row - 1) * rowHeight < height; row++) {
        for (let x = row % 2 ? size / 2 : 0; x < width + size / 2; x += size) {
            seeds.push({ x, y: row * rowHeight });
        }
    }
    return cellsAround(seeds, width, height);
}

function cellsAround(seeds: Point[], width: number, height: number): Point[][] {
    const cells = seeds.map(seed => {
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
        const rounded = cell.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }));
        // Rounding can leave repeated points; drop them.
        return rounded.filter((p, i) => {
            const next = rounded[(i + 1) % rounded.length];
            return p.x !== next.x || p.y !== next.y;
        });
    });
    // Seeds just off the page may have little or nothing left.
    return cells.filter(cell => cell.length >= 3);
}
