import React, { useState } from 'react';
import { generateHexGrid } from './pattern';
import { Choice } from './Choice';
import { PatternScreen } from './PatternScreen';

const SIZES = [
    { label: 'Small', value: 120 },
    { label: 'Medium', value: 200 },
    { label: 'Large', value: 300 },
];

export function HexScreen({ onBack }: { onBack: () => void }) {
    const [size, setSize] = useState(200);

    return (
        <PatternScreen onBack={onBack} options={size} createPattern={margin => generateHexGrid(size, margin)}>
            <Choice title="Size" items={SIZES} selected={size} onSelect={setSize} />
        </PatternScreen>
    );
}
