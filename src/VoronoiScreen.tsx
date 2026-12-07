import React, { useState } from 'react';
import { generateVoronoi } from './pattern';
import { Choice } from './Choice';
import { PatternScreen } from './PatternScreen';

const COUNTS = [
    { label: 'Few', value: 30 },
    { label: 'Medium', value: 80 },
    { label: 'Many', value: 150 },
];

export function VoronoiScreen({ onBack }: { onBack: () => void }) {
    const [count, setCount] = useState(80);

    return (
        <PatternScreen onBack={onBack} options={count} createPattern={() => generateVoronoi(count)}>
            <Choice title="Cells" items={COUNTS} selected={count} onSelect={setCount} />
        </PatternScreen>
    );
}
