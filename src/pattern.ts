import { Element, PluginCommAPI, PluginFileAPI, PluginNoteAPI } from 'sn-plugin-lib';
import { ApiResponse, getCurrentPage } from './utils';
import { hexCells, voronoiCells } from './voronoi';
import { steps } from './curves';
import { mazeWalls } from './maze';
import type { Point, Shape } from './shapes';

function check<T>(label: string, response: unknown) {
    const res = response as ApiResponse<T>;
    if (!res?.success) {
        throw new Error(`${label}: ${JSON.stringify(res)}`);
    }
    return res.result!;
}

export type { Point };
export type Pattern = { width: number; height: number; shapes: Shape[] };

export type TruchetOptions = { shapes: 'triangles' | 'arcs' | 'mixed'; tileSize: number };

export type PenOptions = { penType: number; penWidth: number; penColor: number };

// A quarter disc: the centre corner, then points along a curve between its two neighbours.
function quarterArc(centre: Point, a: Point, b: Point): Point[] {
    const segments = steps(8);
    const points = [centre];
    for (let i = 0; i <= segments; i++) {
        const t = (i / segments) * (Math.PI / 2);
        points.push({
            x: Math.round(centre.x + (a.x - centre.x) * Math.cos(t) + (b.x - centre.x) * Math.sin(t)),
            y: Math.round(centre.y + (a.y - centre.y) * Math.cos(t) + (b.y - centre.y) * Math.sin(t)),
        });
    }
    return points;
}

// Generates shapes for the area inside the margins, then moves them into place.
// Only computes the shapes; nothing is written to the note.
async function build(margin: number, make: (width: number, height: number) => Shape[]): Promise<Pattern> {
    const { width, height } = await getCurrentPage();
    const move = (p: Point) => ({ x: p.x + margin, y: p.y + margin });
    const start = Date.now();
    const shapes = make(width - 2 * margin, height - 2 * margin).map(shape =>
        Array.isArray(shape) ? shape.map(move) : { ...shape, centre: move(shape.centre) },
    );
    console.log(`generate: ${Date.now() - start} ms, ${shapes.length} shapes`);
    return { width, height, shapes };
}

function truchetTiles(width: number, height: number, { shapes, tileSize }: TruchetOptions): Point[][] {
    const cols = Math.max(1, Math.round(width / tileSize));
    const rows = Math.max(1, Math.round(height / tileSize));

    const tiles: Point[][] = [];

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            // Share the page evenly between tiles so no strip is left over.
            const left = Math.round((col * (width - 1)) / cols);
            const right = Math.round(((col + 1) * (width - 1)) / cols);
            const top = Math.round((row * (height - 1)) / rows);
            const bottom = Math.round(((row + 1) * (height - 1)) / rows);

            const corners = [
                { x: left, y: top },
                { x: right, y: top },
                { x: right, y: bottom },
                { x: left, y: bottom },
            ];

            const k = Math.floor(Math.random() * 4); // which of the 4 rotations
            if (shapes === 'triangles' || (shapes === 'mixed' && Math.random() < 0.5)) {
                // Dropping one corner leaves a triangle.
                tiles.push(corners.filter((_, i) => i !== k));
            } else {
                tiles.push(quarterArc(corners[k], corners[(k + 1) % 4], corners[(k + 3) % 4]));
            }
        }
    }

    return tiles;
}

export function generateTruchetTiles(options: TruchetOptions, margin: number) {
    return build(margin, (width, height) => truchetTiles(width, height, options));
}

export function generateVoronoi(count: number, margin: number) {
    return build(margin, (width, height) => voronoiCells(width, height, count));
}

export function generateHexGrid(size: number, margin: number) {
    return build(margin, (width, height) => hexCells(width, height, size));
}

export function generateMaze(cellSize: number, margin: number) {
    return build(margin, (width, height) => mazeWalls(width, height, cellSize));
}

export function generateFrom(
    make: (width: number, height: number, value: number) => Shape[],
    value: number,
    margin: number,
) {
    return build(margin, (width, height) => make(width, height, value));
}

function toGeometry(shape: Shape, pen: PenOptions) {
    const base = {
        ...pen,
        showLassoAfterInsert: false,
        points: [] as Point[],
        ellipseCenterPoint: null as Point | null,
        ellipseMajorAxisRadius: 0,
        ellipseMinorAxisRadius: 0,
        ellipseAngle: 0,
    };
    if (!Array.isArray(shape)) {
        return {
            ...base,
            type: 'GEO_circle',
            ellipseCenterPoint: shape.centre,
            ellipseMajorAxisRadius: shape.radius,
            ellipseMinorAxisRadius: shape.radius,
        };
    }
    if (shape.length === 2) {
        return { ...base, type: 'straightLine', points: shape };
    }
    // Repeat the first point to close the polygon.
    return { ...base, type: 'GEO_polygon', points: [...shape, shape[0]] };
}

// The library doesn't export its Layer type, so list the fields used here.
type Layer = { layerId: number; name: string; isCurrentLayer: boolean };

export async function getPageLayers(): Promise<Layer[]> {
    const { path, page } = await getCurrentPage();
    const layers = check<Layer[]>('getLayers', await PluginFileAPI.getLayers(path, page));
    console.log('layers', JSON.stringify(layers));
    // The note app refuses shapes on the background layer, whose id is negative.
    return layers.filter(layer => layer.layerId >= 0);
}

// `layer` is a layerId; null leaves the layer that createElement picks.
export type Progress = { done: number; label: string }; // done is from 0 to 1

export async function insertPattern(
    { shapes }: Pattern,
    pen: PenOptions,
    layer: number | null,
    onProgress: (progress: Progress) => void,
) {
    const { path, page } = await getCurrentPage();
    const elements: Element[] = [];

    const createOne = async (shape: Shape) => {
        const element = check<Element>(
            'createElement',
            await PluginCommAPI.createElement(Element.TYPE_GEO),
        );
        element.pageNum = page;
        if (layer !== null) {
            element.layerNum = layer;
        }
        element.geometry = toGeometry(shape, pen);
        return element;
    };

    let start = Date.now();
    const log = (step: string) => {
        console.log(`${step}: ${Date.now() - start} ms`);
        start = Date.now();
    };

    try {
        // Create a batch at once instead of waiting for each one in turn.
        const BATCH = 20;
        let shown = -1;
        for (let i = 0; i < shapes.length; i += BATCH) {
            // Creating the shapes fills the first 70% of the bar. Only redraw every
            // tenth, as each redraw takes time on an e-ink screen.
            const tenth = Math.floor((i / shapes.length) * 10);
            if (tenth > shown) {
                shown = tenth;
                onProgress({ done: (i / shapes.length) * 0.7, label: `Preparing ${i} of ${shapes.length} shapes` });
            }
            elements.push(...(await Promise.all(shapes.slice(i, i + BATCH).map(createOne))));
        }

        log('createElement');

        onProgress({ done: 0.7, label: 'Saving the note' });
        // Save first so reloading doesn't drop unsaved handwriting.
        check('saveCurrentNote', await PluginNoteAPI.saveCurrentNote());
        // One call, so that a single undo removes the whole pattern. It reports no
        // progress, so say that it can take a while.
        onProgress({ done: 0.8, label: `Adding ${elements.length} shapes to the page. This may take a while.` });
        check('insertElements', await PluginFileAPI.insertElements(path, page, elements));
        log('insertElements');
        onProgress({ done: 0.95, label: 'Reloading the page' });
        check('reloadFile', await PluginCommAPI.reloadFile());
        log('reloadFile');
    } finally {
        // Free the native memory held by each element.
        elements.forEach(element => PluginCommAPI.recycleElement(element.uuid));
    }
}
