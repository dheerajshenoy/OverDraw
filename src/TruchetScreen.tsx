import React, { useState } from 'react';
import { generateTruchetTiles, TruchetOptions } from './pattern';
import { Choice } from './Choice';
import { PatternScreen } from './PatternScreen';

const SHAPES: { label: string; value: TruchetOptions['shapes'] }[] = [
    { label: 'Triangles', value: 'triangles' },
    { label: 'Arcs', value: 'arcs' },
    { label: 'Mixed', value: 'mixed' },
];

const SIZES = [
    { label: 'Small', value: 100 },
    { label: 'Medium', value: 200 },
    { label: 'Large', value: 300 },
];

export function TruchetScreen({ onBack }: { onBack: () => void }) {
    const [options, setOptions] = useState<TruchetOptions>({ shapes: 'mixed', tileSize: 200 });

    return (
        <PatternScreen
            onBack={onBack}
            options={options}
            createPattern={margin => generateTruchetTiles(options, margin)}>
            <Choice
                title="Shapes"
                items={SHAPES}
                selected={options.shapes}
                onSelect={value => setOptions({ ...options, shapes: value })}
            />
            <Choice
                title="Tile size"
                items={SIZES}
                selected={options.tileSize}
                onSelect={tileSize => setOptions({ ...options, tileSize })}
            />
        </PatternScreen>
    );
}
