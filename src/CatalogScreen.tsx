import React, { useState } from 'react';
import { generateFrom } from './pattern';
import { Entry } from './catalog';
import { Choice } from './Choice';
import { PatternScreen } from './PatternScreen';

export function CatalogScreen({ entry, onBack }: { entry: Entry; onBack: () => void }) {
    const [value, setValue] = useState(entry.initial);

    return (
        <PatternScreen
            onBack={onBack}
            options={value}
            createPattern={margin => generateFrom(entry.make, value, margin)}>
            <Choice title={entry.option} items={entry.choices} selected={value} onSelect={setValue} />
        </PatternScreen>
    );
}
