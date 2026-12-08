import * as g from './generators';
import type { Shape } from './shapes';

export type Entry = {
    id: string;
    title: string;
    description: string;
    option: string;
    choices: { label: string; value: number }[];
    initial: number;
    make: (width: number, height: number, value: number) => Shape[];
};

const three = (labels: string[], values: number[]) =>
    values.map((value, i) => ({ label: labels[i], value }));
const SIZE = ['Small', 'Medium', 'Large'];
const AMOUNT = ['Few', 'Medium', 'Many'];

// Patterns with a single option. Add new ones here.
export const CATALOG: Entry[] = [
    { id: 'dots', title: 'Dot Grid', description: 'Evenly spaced dots', option: 'Spacing',
        choices: three(SIZE, [100, 150, 200]), initial: 150, make: g.dotGrid },
    { id: 'isometric', title: 'Isometric Grid', description: 'Guide for 3D sketching', option: 'Spacing',
        choices: three(SIZE, [100, 150, 250]), initial: 150, make: g.isometricGrid },
    { id: 'rings', title: 'Concentric Circles', description: 'Rings like ripples', option: 'Gap',
        choices: three(SIZE, [30, 50, 80]), initial: 50, make: g.concentricCircles },
    { id: 'perspective', title: 'Perspective Grid', description: 'Lines to vanishing points', option: 'Points',
        choices: [{ label: 'One', value: 1 }, { label: 'Two', value: 2 }], initial: 1, make: g.perspectiveGrid },
    { id: 'chords', title: 'Random Chords', description: 'Lines across the page', option: 'Lines',
        choices: three(AMOUNT, [10, 25, 50]), initial: 25, make: g.randomChords },
    { id: 'packing', title: 'Circle Packing', description: 'Circles that do not overlap', option: 'Circles',
        choices: three(AMOUNT, [40, 100, 200]), initial: 100, make: g.circlePacking },
    { id: 'mandala', title: 'Mandala Guide', description: 'Layered petals and beads', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.mandala },
    { id: 'lace', title: 'Lace Mandala', description: 'Fine, densely detailed rings', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.laceMandala },
    { id: 'lotus', title: 'Lotus Mandala', description: 'Overlapping layers of petals', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.lotusMandala },
    { id: 'subdivision', title: 'Subdivision', description: 'Random rectangles', option: 'Splits',
        choices: three(AMOUNT, [3, 5, 7]), initial: 5, make: g.subdivision },
    { id: 'flow', title: 'Flow Field', description: 'Swirling curves', option: 'Curves',
        choices: three(AMOUNT, [50, 120, 250]), initial: 120, make: g.flowField },
];
