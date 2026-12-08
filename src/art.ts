// Decorative patterns to ink, fill or colour.
import { steps } from './curves';
import { circle, clipLine, keep, open, point, random } from './generators';
import type { Point, Shape } from './shapes';

const lerp = (a: Point, b: Point, t: number): Point => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
});

// A border, then curves from one edge to another that divide it into regions.
export function zentangle(width: number, height: number, strings: number): Shape[] {
    const w = width - 1;
    const h = height - 1;
    const edge = (side: number): Point => {
        const t = random(0.1, 0.9);
        return [{ x: t * w, y: 0 }, { x: w, y: t * h }, { x: t * w, y: h }, { x: 0, y: t * h }][side];
    };
    const shapes: Shape[] = [[point(0, 0), point(w, 0), point(w, h), point(0, h)]];

    for (let i = 0; i < strings; i++) {
        const side = Math.floor(random(0, 4));
        const a = edge(side);
        const b = edge((side + 1 + Math.floor(random(0, 3))) % 4);
        const bend = { x: random(0, w), y: random(0, h) };
        const count = steps(24);
        shapes.push(open(Array.from({ length: count + 1 }, (_, k) => {
            const p = lerp(lerp(a, bend, k / count), lerp(bend, b, k / count), k / count);
            return point(p.x, p.y);
        })));
    }
    return shapes;
}

// Eight-pointed stars that touch tip to tip, with a smaller star inside each.
export function starTiling(width: number, height: number, size: number): Shape[] {
    const cols = Math.floor(width / size);
    const rows = Math.floor(height / size);
    const left = (width - cols * size) / 2;
    const top = (height - rows * size) / 2;
    const shapes: Shape[] = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const cx = left + (col + 0.5) * size;
            const cy = top + (row + 0.5) * size;
            const star = (radius: number, turn: number) =>
                Array.from({ length: 16 }, (_, i) => {
                    // Every other corner sits closer in. 0.765 keeps the edges straight.
                    const r = i % 2 ? radius * 0.765 : radius;
                    const angle = (i * Math.PI) / 8 + turn;
                    return point(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
                });
            shapes.push(star(size / 2, 0), star(size / 4, Math.PI / 8));
        }
    }
    return shapes;
}

// A woven plait. Each crossing is a diamond-shaped tile; some are turned into
// bends instead, which is what creates the knots.
export function celticKnot(width: number, height: number, unit: number): Shape[] {
    const cols = Math.max(2, Math.floor((width - 1) / (unit * 2)));
    const rows = Math.max(2, Math.floor((height - 1) / (unit * 2)));
    const left = (width - cols * unit * 2) / 2;
    const top = (height - rows * unit * 2) / 2;
    const half = unit / 2;
    const gap = unit * 0.18; // half the width of the ribbon
    const shapes: Shape[] = [];

    for (let i = 0; i <= cols * 2; i++) {
        for (let j = 0; j <= rows * 2; j++) {
            if ((i + j) % 2 === 0) {
                continue;
            }
            const at = (x: number, y: number) => point(left + i * unit + x, top + j * unit + y);

            // Both edges of a ribbon bending from `a` to `b` towards the tile's centre.
            const bend = (a: Point, b: Point) => {
                for (const side of [-gap, gap]) {
                    const count = steps(8);
                    shapes.push(open(Array.from({ length: count + 1 }, (_, k) => {
                        const t = k / count;
                        const p = lerp(lerp(a, { x: 0, y: 0 }, t), lerp({ x: 0, y: 0 }, b, t), t);
                        // Shift sideways, at right angles to the curve.
                        const dx = (1 - t) * -a.x + t * b.x;
                        const dy = (1 - t) * -a.y + t * b.y;
                        const length = Math.hypot(dx, dy);
                        return at(p.x - (dy / length) * side, p.y + (dx / length) * side);
                    })));
                }
            };
            const nw = { x: -half, y: -half };
            const ne = { x: half, y: -half };
            const sw = { x: -half, y: half };
            const se = { x: half, y: half };

            if (i === 0) {
                bend(ne, se);
            } else if (i === cols * 2) {
                bend(nw, sw);
            } else if (j === 0) {
                bend(sw, se);
            } else if (j === rows * 2) {
                bend(nw, ne);
            } else if (random(0, 1) < 0.25) {
                if (random(0, 1) < 0.5) {
                    bend(nw, ne);
                    bend(sw, se);
                } else {
                    bend(nw, sw);
                    bend(ne, se);
                }
            } else {
                // A crossing: one ribbon runs straight over, the other stops at its edges.
                const slope = i % 2 ? 1 : -1;
                const s = Math.SQRT1_2;
                const end = half * Math.SQRT2;
                // `along` and `across` are measured relative to the ribbon on top.
                const place = (along: number, across: number) =>
                    at((along - across) * s, (along + across) * s * slope);
                for (const side of [-gap, gap]) {
                    shapes.push([place(-end, side), place(end, side)]);
                    shapes.push([place(side, -end), place(side, -gap)]);
                    shapes.push([place(side, gap), place(side, end)]);
                }
            }
        }
    }
    return shapes;
}

// Circles placed like sunflower seeds, each turned by the golden angle.
export function phyllotaxis(width: number, height: number, count: number): Shape[] {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const spread = (Math.min(width, height) / 2 - 30) / Math.sqrt(count);
    return Array.from({ length: count }, (_, i) => {
        const r = spread * Math.sqrt(i + 0.5);
        return circle(
            width / 2 + r * Math.cos(i * golden),
            height / 2 + r * Math.sin(i * golden),
            spread * (0.4 + (0.4 * i) / count),
        );
    });
}

// Rows of overlapping scales, each row lying over the one above it.
export function scales(width: number, height: number, radius: number): Shape[] {
    const centres: Point[] = [];
    for (let row = 0; (row * radius) / 2 < height + radius; row++) {
        for (let x = row % 2 ? radius : 0; x < width + radius; x += radius * 2) {
            centres.push({ x, y: (row * radius) / 2 });
        }
    }

    return centres.flatMap(centre => {
        // Only scales in lower rows, close by, can cover this one.
        const front = centres.filter(c => c.y > centre.y && Math.abs(c.x - centre.x) <= radius * 2);
        const hidden = (p: Point) =>
            p.x < 0 || p.y < 0 || p.x > width - 1 || p.y > height - 1 ||
            front.some(c => Math.hypot(p.x - c.x, p.y - c.y) < radius - 1);

        return [1, 0.66, 0.33].flatMap(size => {
            const shapes: Shape[] = [];
            let run: Point[] = [];
            const finish = () => {
                if (run.length > 1) {
                    shapes.push(open(run));
                }
                run = [];
            };
            const count = steps(32);
            for (let i = 0; i <= count; i++) {
                const angle = (i * 2 * Math.PI) / count;
                const p = point(
                    centre.x + radius * size * Math.cos(angle),
                    centre.y + radius * size * Math.sin(angle),
                );
                if (hidden(p)) {
                    finish();
                } else {
                    run.push(p);
                }
            }
            finish();
            return shapes;
        });
    });
}

// Penrose rhombs, made by repeatedly cutting triangles by the golden ratio.
export function penrose(width: number, height: number, size: number): Shape[] {
    const ratio = (1 + Math.sqrt(5)) / 2;
    type Triangle = { thin: boolean; a: Point; b: Point; c: Point };
    const reach = Math.hypot(width, height) / 2 + size;
    const corner = (i: number) => ({
        x: width / 2 + reach * Math.cos((i * Math.PI) / 5),
        y: height / 2 + reach * Math.sin((i * Math.PI) / 5),
    });
    // Ten triangles around the centre, every other one mirrored.
    let triangles: Triangle[] = Array.from({ length: 10 }, (_, i) => ({
        thin: true,
        a: { x: width / 2, y: height / 2 },
        b: corner(i % 2 ? i : i + 1),
        c: corner(i % 2 ? i + 1 : i),
    }));

    for (let side = reach; side > size; side /= ratio) {
        triangles = triangles.flatMap(({ thin, a, b, c }): Triangle[] => {
            if (thin) {
                const p = lerp(a, b, 1 / ratio);
                return [{ thin: true, a: c, b: p, c: b }, { thin: false, a: p, b: c, c: a }];
            }
            const q = lerp(b, a, 1 / ratio);
            const r = lerp(b, c, 1 / ratio);
            return [
                { thin: false, a: r, b: c, c: a },
                { thin: false, a: q, b: r, c: b },
                { thin: true, a: r, b: q, c: a },
            ];
        });
    }

    // Two triangles make a rhomb, so skip the shared third side (b to c).
    const edges = new Map<string, Point[] | null>();
    for (const { a, b, c } of triangles) {
        for (const [from, to] of [[a, b], [a, c]]) {
            const [p, q] = [point(from.x, from.y), point(to.x, to.y)];
            const key = [`${p.x},${p.y}`, `${q.x},${q.y}`].sort().join(' ');
            edges.set(key, clipLine(p, q, width, height));
        }
    }
    return keep([...edges.values()]);
}

// Contour lines of a few random hills, found with marching squares.
export function contours(width: number, height: number, levels: number): Shape[] {
    const hills = Array.from({ length: 9 }, () => ({
        x: random(0, width),
        y: random(0, height),
        spread: random(0.12, 0.3) * width,
        tall: random(-0.6, 1),
    }));
    // Smoother lines need a finer grid: 30 pixels normally, down to 7.5.
    const cell = 120 / steps(4);
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const at = (i: number, j: number) => ({ x: (i * (width - 1)) / cols, y: (j * (height - 1)) / rows });
    const values = Array.from({ length: cols + 1 }, (_, i) =>
        Array.from({ length: rows + 1 }, (__, j) => {
            const p = at(i, j);
            return hills.reduce((sum, h) =>
                sum + h.tall * Math.exp(-((p.x - h.x) ** 2 + (p.y - h.y) ** 2) / h.spread ** 2), 0);
        }),
    );
    const flat = values.flat();
    const low = Math.min(...flat);
    const high = Math.max(...flat);
    const shapes: Shape[] = [];

    for (let level = 1; level <= levels; level++) {
        const target = low + ((high - low) * level) / (levels + 1);
        const segments: Point[][] = [];
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const square = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
                // Where the contour crosses the sides of this square.
                const crossings: Point[] = [];
                square.forEach(([x, y], k) => {
                    const [nx, ny] = square[(k + 1) % 4];
                    const a = values[x][y];
                    const b = values[nx][ny];
                    if (a > target !== b > target) {
                        const p = lerp(at(x, y), at(nx, ny), (target - a) / (b - a));
                        crossings.push(point(p.x, p.y));
                    }
                });
                for (let k = 0; k + 1 < crossings.length; k += 2) {
                    segments.push([crossings[k], crossings[k + 1]]);
                }
            }
        }
        shapes.push(...join(segments).map(open));
    }
    return shapes;
}

// Joins segments that share an end into longer paths, so there are fewer shapes.
function join(segments: Point[][]): Point[][] {
    const key = (p: Point) => `${p.x},${p.y}`;
    const ends = new Map<string, Point[][]>();
    for (const s of segments) {
        for (const p of s) {
            ends.set(key(p), [...(ends.get(key(p)) ?? []), s]);
        }
    }
    const used = new Set<Point[]>();
    const paths: Point[][] = [];

    for (const first of segments) {
        if (used.has(first)) {
            continue;
        }
        used.add(first);
        const path = [...first];
        // Grow from the end, then turn the path round and grow from the other end.
        for (let pass = 0; pass < 2; pass++) {
            for (;;) {
                const tip = key(path[path.length - 1]);
                const next = ends.get(tip)?.find(s => !used.has(s));
                if (!next) {
                    break;
                }
                used.add(next);
                path.push(key(next[0]) === tip ? next[1] : next[0]);
            }
            path.reverse();
        }
        paths.push(path);
    }
    return paths;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// The curve traced by a pen in a wheel rolling inside a ring.
export function spirograph(width: number, height: number, lobes: number): Shape[] {
    // Wheel sizes that share no factor with the ring give exactly `lobes` loops.
    const wheels = Array.from({ length: lobes }, (_, i) => i).filter(i => i > 1 && gcd(i, lobes) === 1);
    const max = Math.min(width, height) / 2 - 10;

    return [1, 0.55].map(size => {
        const wheel = wheels[Math.floor(random(0, wheels.length))];
        const arm = wheel * random(0.6, 1.2);
        const scale = (max * size) / (lobes - wheel + arm);
        const count = steps(30 * Math.max(wheel, lobes - wheel));
        return Array.from({ length: count }, (_, i) => {
            const t = (i / count) * 2 * Math.PI * wheel;
            const spin = ((lobes - wheel) / wheel) * t;
            return point(
                width / 2 + scale * ((lobes - wheel) * Math.cos(t) + arm * Math.cos(spin)),
                height / 2 + scale * ((lobes - wheel) * Math.sin(t) - arm * Math.sin(spin)),
            );
        });
    });
}

// Straight lines between neighbouring spokes, which together look curved.
export function stringArt(width: number, height: number, count: number): Shape[] {
    const sides = [3, 4, 5, 6][Math.floor(random(0, 4))];
    const max = Math.min(width, height) / 2 - 10;
    const centre = { x: width / 2, y: height / 2 };
    const tips = Array.from({ length: sides }, (_, i) => {
        const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
        return { x: centre.x + max * Math.cos(angle), y: centre.y + max * Math.sin(angle) };
    });

    return tips.flatMap((tip, i) => {
        const next = tips[(i + 1) % sides];
        const strings = Array.from({ length: count - 1 }, (_, k) => {
            const a = lerp(centre, tip, (k + 1) / count);
            const b = lerp(next, centre, (k + 1) / count);
            return [point(a.x, a.y), point(b.x, b.y)];
        });
        return [[point(centre.x, centre.y), point(tip.x, tip.y)], ...strings];
    });
}
