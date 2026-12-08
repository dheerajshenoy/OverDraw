// Drawing guides and doodle prompts.
import { steps } from './curves';
import { circle, keep, lineThrough, open, point, random } from './generators';
import type { Point, Shape } from './shapes';

export function polarGrid(width: number, height: number, spokes: number): Shape[] {
    const cx = width / 2;
    const cy = height / 2;
    const max = Math.min(width, height) / 2 - 10;
    const rings = Array.from({ length: 8 }, (_, i) => circle(cx, cy, (max * (i + 1)) / 8));
    const lines = Array.from({ length: spokes }, (_, i) => {
        const angle = (i * 2 * Math.PI) / spokes;
        return [point(cx, cy), point(cx + max * Math.cos(angle), cy + max * Math.sin(angle))];
    });
    return [...rings, ...lines];
}

// A golden rectangle cut into ever smaller squares, with a quarter circle in each.
export function goldenSpiral(width: number, height: number, squares: number): Shape[] {
    const ratio = (1 + Math.sqrt(5)) / 2;
    const wide = Math.min(width - 2, (height - 2) / ratio);
    let left = (width - wide) / 2;
    let top = (height - wide * ratio) / 2;
    let right = left + wide;
    let bottom = top + wide * ratio;
    const shapes: Shape[] = [];

    for (let i = 0; i < squares; i++) {
        const side = Math.min(right - left, bottom - top);
        // Squares are cut from the top, right, bottom and left in turn.
        const turn = i % 4;
        const x = turn === 1 ? right - side : left;
        const y = turn === 2 ? bottom - side : top;
        shapes.push([point(x, y), point(x + side, y), point(x + side, y + side), point(x, y + side)]);

        // The arc turns around one corner of the square.
        const cx = turn === 1 || turn === 0 ? x : x + side;
        const cy = turn === 1 || turn === 2 ? y : y + side;
        const count = steps(16);
        shapes.push(open(Array.from({ length: count + 1 }, (_, k) => {
            const angle = (turn - 1 + k / count) * (Math.PI / 2);
            return point(cx + side * Math.cos(angle), cy + side * Math.sin(angle));
        })));

        if (turn === 0) {
            top += side;
        } else if (turn === 1) {
            right -= side;
        } else if (turn === 2) {
            bottom -= side;
        } else {
            left += side;
        }
    }
    return shapes;
}

// Splits the page into equal parts each way; 3 gives the rule of thirds.
export function compositionGrid(width: number, height: number, parts: number): Shape[] {
    const w = width - 1;
    const h = height - 1;
    const shapes: Shape[] = [[point(0, 0), point(w, 0), point(w, h), point(0, h)]];
    for (let i = 1; i < parts; i++) {
        shapes.push([point((w * i) / parts, 0), point((w * i) / parts, h)]);
        shapes.push([point(0, (h * i) / parts), point(w, (h * i) / parts)]);
    }
    return shapes;
}

// Ascender, x-height, baseline and descender lines, with slant guides.
export function letteringLines(width: number, height: number, xHeight: number): Shape[] {
    const shapes: Shape[] = [];
    for (let top = 0; top + xHeight * 3 < height; top += xHeight * 4) {
        for (let i = 0; i < 4; i++) {
            shapes.push([point(0, top + xHeight * i), point(width - 1, top + xHeight * i)]);
        }
    }
    const slant = (-65 * Math.PI) / 180;
    const slants = [];
    for (let x = 0; x < width + height / 2; x += xHeight * 3) {
        slants.push(lineThrough(x, 0, slant, width, height));
    }
    return [...shapes, ...keep(slants)];
}

export function musicStaves(width: number, height: number, gap: number): Shape[] {
    const shapes: Shape[] = [];
    for (let top = gap * 2; top + gap * 4 < height; top += gap * 10) {
        for (let i = 0; i < 5; i++) {
            shapes.push([point(0, top + gap * i), point(width - 1, top + gap * i)]);
        }
    }
    return shapes;
}

// Rows of one to three panels, with gutters between them.
export function comicPanels(width: number, height: number, rows: number): Shape[] {
    const gutter = 30;
    const tall = (height - 1 - gutter * (rows - 1)) / rows;
    const shapes: Shape[] = [];
    for (let row = 0; row < rows; row++) {
        const top = row * (tall + gutter);
        const weights = Array.from({ length: 1 + Math.floor(random(0, 3)) }, () => random(1, 2));
        const total = weights.reduce((a, b) => a + b);
        const space = width - 1 - gutter * (weights.length - 1);
        let left = 0;
        for (const weight of weights) {
            const right = left + (space * weight) / total;
            shapes.push([
                point(left, top), point(right, top), point(right, top + tall), point(left, top + tall),
            ]);
            left = right + gutter;
        }
    }
    return shapes;
}

// One random loose line in each cell, to turn into a drawing.
export function squiggles(width: number, height: number, columns: number): Shape[] {
    const size = width / columns;
    const shapes: Shape[] = [];
    for (let row = 0; row < Math.floor(height / size); row++) {
        for (let col = 0; col < columns; col++) {
            const spot = () => ({
                x: (col + random(0.2, 0.8)) * size,
                y: (row + random(0.2, 0.8)) * size,
            });
            const [a, b, c, d] = [spot(), spot(), spot(), spot()];
            // A cubic Bezier curve through four random control points.
            const count = steps(16);
            const path: Point[] = Array.from({ length: count + 1 }, (_, i) => {
                const t = i / count;
                const u = 1 - t;
                const mix = (p: number, q: number, r: number, s: number) =>
                    u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s;
                return point(mix(a.x, b.x, c.x, d.x), mix(a.y, b.y, c.y, d.y));
            });
            shapes.push(open(path));
        }
    }
    return shapes;
}

// Scattered dots that keep their distance, to join up however you like.
export function dotField(width: number, height: number, count: number): Shape[] {
    const gap = Math.sqrt((width * height) / count) * 0.6;
    const dots: Point[] = [];
    for (let attempt = 0; attempt < count * 30 && dots.length < count; attempt++) {
        const spot = point(random(10, width - 10), random(10, height - 10));
        if (dots.every(d => Math.hypot(d.x - spot.x, d.y - spot.y) >= gap)) {
            dots.push(spot);
        }
    }
    return dots.map(d => circle(d.x, d.y, 5));
}
