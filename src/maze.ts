import type { Point } from './pattern';

// Returns the walls of a random maze as 2-point lines.
export function mazeWalls(width: number, height: number, cellSize: number): Point[][] {
    const cols = Math.max(1, Math.round(width / cellSize));
    const rows = Math.max(1, Math.round(height / cellSize));

    // Passages that have been opened, stored as "cellA-cellB" (smaller number first).
    const open = new Set<string>();
    const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;

    // Depth-first search: walk to a random unvisited neighbour, back up when stuck.
    const visited = new Set([0]);
    const stack = [0];
    while (stack.length > 0) {
        const cell = stack[stack.length - 1];
        const col = cell % cols;
        const row = Math.floor(cell / cols);
        const next = [
            col > 0 ? cell - 1 : -1,
            col < cols - 1 ? cell + 1 : -1,
            row > 0 ? cell - cols : -1,
            row < rows - 1 ? cell + cols : -1,
        ].filter(n => n >= 0 && !visited.has(n));

        if (next.length === 0) {
            stack.pop();
            continue;
        }
        const chosen = next[Math.floor(Math.random() * next.length)];
        open.add(key(cell, chosen));
        visited.add(chosen);
        stack.push(chosen);
    }

    const x = (col: number) => Math.round((col * (width - 1)) / cols);
    const y = (row: number) => Math.round((row * (height - 1)) / rows);
    const walls: Point[][] = [];

    // Joins neighbouring pieces on one grid line into a single wall, to insert fewer shapes.
    const addRuns = (length: number, isWall: (i: number) => boolean, at: (i: number) => Point) => {
        let start = -1;
        for (let i = 0; i <= length; i++) {
            const wall = i < length && isWall(i);
            if (wall && start < 0) {
                start = i;
            } else if (!wall && start >= 0) {
                walls.push([at(start), at(i)]);
                start = -1;
            }
        }
    };

    // Horizontal lines. The first top piece and last bottom piece are the way in and out.
    for (let row = 0; row <= rows; row++) {
        addRuns(cols, col => {
            if (row === 0) {
                return col !== 0;
            }
            if (row === rows) {
                return col !== cols - 1;
            }
            return !open.has(key((row - 1) * cols + col, row * cols + col));
        }, col => ({ x: x(col), y: y(row) }));
    }
    // Vertical lines.
    for (let col = 0; col <= cols; col++) {
        addRuns(
            rows,
            row => col === 0 || col === cols || !open.has(key(row * cols + col - 1, row * cols + col)),
            row => ({ x: x(col), y: y(row) }),
        );
    }
    return walls;
}
