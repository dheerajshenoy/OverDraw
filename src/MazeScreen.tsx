import React, { useState } from 'react';
import { generateMaze } from './pattern';
import { Choice } from './Choice';
import { PatternScreen } from './PatternScreen';

const SIZES = [
    { label: 'Small', value: 100 },
    { label: 'Medium', value: 150 },
    { label: 'Large', value: 250 },
];

export function MazeScreen({ onBack }: { onBack: () => void }) {
    const [cellSize, setSize] = useState(150);

    return (
        <PatternScreen onBack={onBack} options={cellSize} createPattern={margin => generateMaze(cellSize, margin)}>
            <Choice title="Cell size" items={SIZES} selected={cellSize} onSelect={setSize} />
        </PatternScreen>
    );
}
