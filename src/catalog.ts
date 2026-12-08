import * as art from './art';
import * as g from './generators';
import * as guides from './guides';
import type { Shape } from './shapes';

export const CATEGORIES = ['Guides', 'Tilings', 'Mandalas', 'Freeform'] as const;
export type Category = (typeof CATEGORIES)[number];

export type Entry = {
    id: string;
    title: string;
    description: string;
    category: Category;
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
    { id: 'dots', title: 'Dot Grid', description: 'Evenly spaced dots', category: 'Guides', option: 'Spacing',
        choices: three(SIZE, [100, 150, 200]), initial: 150, make: g.dotGrid },
    { id: 'isometric', title: 'Isometric Grid', description: 'Guide for 3D sketching', category: 'Guides', option: 'Spacing',
        choices: three(SIZE, [100, 150, 250]), initial: 150, make: g.isometricGrid },
    { id: 'perspective', title: 'Perspective Grid', description: 'Lines to vanishing points', category: 'Guides', option: 'Points',
        choices: [{ label: 'One', value: 1 }, { label: 'Two', value: 2 }], initial: 1, make: g.perspectiveGrid },
    { id: 'polar', title: 'Polar Grid', description: 'Rings and spokes', category: 'Guides', option: 'Spokes',
        choices: three(['8', '12', '24'], [8, 12, 24]), initial: 12, make: guides.polarGrid },
    { id: 'golden', title: 'Golden Spiral', description: 'Golden ratio squares and arcs', category: 'Guides', option: 'Squares',
        choices: three(['6', '8', '10'], [6, 8, 10]), initial: 8, make: guides.goldenSpiral },
    { id: 'composition', title: 'Composition Grid', description: 'Thirds and other divisions', category: 'Guides', option: 'Parts',
        choices: three(['3', '4', '5'], [3, 4, 5]), initial: 3, make: guides.compositionGrid },
    { id: 'lettering', title: 'Lettering Lines', description: 'Baselines and slant guides', category: 'Guides', option: 'Size',
        choices: three(SIZE, [30, 45, 65]), initial: 45, make: guides.letteringLines },
    { id: 'staves', title: 'Music Staves', description: 'Blank sheet music', category: 'Guides', option: 'Size',
        choices: three(SIZE, [18, 24, 32]), initial: 24, make: guides.musicStaves },
    { id: 'comic', title: 'Comic Panels', description: 'Random panel layout', category: 'Guides', option: 'Rows',
        choices: three(['2', '3', '4'], [2, 3, 4]), initial: 3, make: guides.comicPanels },
    { id: 'chords', title: 'Random Chords', description: 'Lines across the page', category: 'Freeform', option: 'Lines',
        choices: three(AMOUNT, [10, 25, 50]), initial: 25, make: g.randomChords },
    { id: 'rings', title: 'Concentric Circles', description: 'Rings like ripples', category: 'Freeform', option: 'Gap',
        choices: three(SIZE, [30, 50, 80]), initial: 50, make: g.concentricCircles },
    { id: 'packing', title: 'Circle Packing', description: 'Circles that do not overlap', category: 'Freeform', option: 'Circles',
        choices: three(AMOUNT, [40, 100, 200]), initial: 100, make: g.circlePacking },
    { id: 'subdivision', title: 'Subdivision', description: 'Random rectangles', category: 'Freeform', option: 'Splits',
        choices: three(AMOUNT, [3, 5, 7]), initial: 5, make: g.subdivision },
    { id: 'flow', title: 'Flow Field', description: 'Swirling curves', category: 'Freeform', option: 'Curves',
        choices: three(AMOUNT, [50, 120, 250]), initial: 120, make: g.flowField },
    { id: 'zentangle', title: 'Zentangle Strings', description: 'Regions to fill with textures', category: 'Freeform', option: 'Strings',
        choices: three(AMOUNT, [3, 5, 8]), initial: 5, make: art.zentangle },
    { id: 'squiggles', title: 'Squiggles', description: 'Doodle prompts to complete', category: 'Freeform', option: 'Columns',
        choices: three(['2', '3', '4'], [2, 3, 4]), initial: 3, make: guides.squiggles },
    { id: 'dotfield', title: 'Connect the Dots', description: 'Scattered dots to join', category: 'Freeform', option: 'Dots',
        choices: three(AMOUNT, [60, 150, 300]), initial: 150, make: guides.dotField },
    { id: 'phyllotaxis', title: 'Sunflower Spiral', description: 'Seeds at the golden angle', category: 'Freeform', option: 'Seeds',
        choices: three(AMOUNT, [100, 250, 500]), initial: 250, make: art.phyllotaxis },
    { id: 'contours', title: 'Contour Map', description: 'Lines of random hills', category: 'Freeform', option: 'Levels',
        choices: three(AMOUNT, [6, 10, 16]), initial: 10, make: art.contours },
    { id: 'spirograph', title: 'Spirograph', description: 'Looping geared curves', category: 'Freeform', option: 'Loops',
        choices: three(['5', '7', '11'], [5, 7, 11]), initial: 7, make: art.spirograph },
    { id: 'stringart', title: 'String Art', description: 'Straight lines forming curves', category: 'Freeform', option: 'Strings',
        choices: three(AMOUNT, [10, 16, 24]), initial: 16, make: art.stringArt },
    { id: 'stars', title: 'Star Tiling', description: 'Eight-pointed stars', category: 'Tilings', option: 'Size',
        choices: three(SIZE, [150, 220, 350]), initial: 220, make: art.starTiling },
    { id: 'celtic', title: 'Celtic Knot', description: 'Woven knotwork to ink', category: 'Tilings', option: 'Size',
        choices: three(SIZE, [60, 90, 130]), initial: 90, make: art.celticKnot },
    { id: 'scales', title: 'Scales', description: 'Overlapping wave scales', category: 'Tilings', option: 'Size',
        choices: three(SIZE, [120, 180, 260]), initial: 180, make: art.scales },
    { id: 'penrose', title: 'Penrose Tiling', description: 'Tiles that never repeat', category: 'Tilings', option: 'Size',
        choices: three(SIZE, [100, 160, 260]), initial: 160, make: art.penrose },
    { id: 'mandala', title: 'Mandala Guide', description: 'Layered petals and beads', category: 'Mandalas', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.mandala },
    { id: 'lace', title: 'Lace Mandala', description: 'Fine, densely detailed rings', category: 'Mandalas', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.laceMandala },
    { id: 'lotus', title: 'Lotus Mandala', description: 'Overlapping layers of petals', category: 'Mandalas', option: 'Symmetry',
        choices: three(['6', '8', '12'], [6, 8, 12]), initial: 8, make: g.lotusMandala },
];
