# OverDraw

A Supernote plugin that generates patterns on a note page for you to draw over.

## Patterns

| Pattern | Description | Option |
|---|---|---|
| Truchet Tiles | Random triangles and quarter arcs | Shapes, tile size |
| Voronoi Cells | Random irregular cells | Cell count |
| Hexagonal Grid | Evenly tiled hexagons | Size |
| Maze | A random maze with an entrance and exit | Cell size |
| Dot Grid | Evenly spaced dots | Spacing |
| Isometric Grid | Guide for 3D sketching | Spacing |
| Concentric Circles | Rings like ripples | Gap |
| Perspective Grid | Lines to one or two vanishing points | Points |
| Random Chords | Straight lines across the page | Line count |
| Circle Packing | Circles that do not overlap | Circle count |
| Mandala Guide | Layers of petals, points, diamonds, scallops and beads | Symmetry |
| Lace Mandala | Fine rings of arches, fans, veined petals and lattices | Symmetry |
| Lotus Mandala | Overlapping layers of decorated petals | Symmetry |
| Subdivision | Page split into random rectangles | Splits |
| Flow Field | Swirling curves | Curve count |

## Usage

1. Open a note and start the plugin from the side button.
2. Pick a pattern and set its options.
3. Optionally open **Settings** to choose the line width, colour, margin and layer.
4. Tap **Generate Pattern** to preview it, then **Apply Pattern** to add it to the page.

Untick **Show preview** to apply a pattern directly.

## Building

Requires Node 18 or later.

```sh
npm install
./buildPlugin.sh
```

This creates `build/outputs/Overdraw.snplg`. Copy it to the `MyStyle` folder on the
device, then go to **Settings > Apps > Plugins > Add Plugin**.

## Development

With the device connected over `adb`:

| Command | What it does |
|---|---|
| `./dev.sh install` | Builds and copies the plugin to the device for installing |
| `./dev.sh` | Builds, hot reloads and shows the logs |
| `./dev.sh logs` | Shows the logs |

### Project layout

| Path | Contents |
|---|---|
| `App.tsx` | Card list of patterns |
| `src/PatternScreen.tsx` | Settings, preview and buttons shared by all patterns |
| `src/pattern.ts` | Builds patterns and inserts them into the note |
| `src/generators.ts`, `src/maze.ts`, `src/voronoi.ts` | Pattern algorithms |
| `src/catalog.ts` | Patterns that have a single option |
| `src/Preview.tsx` | On-screen preview |

### Adding a pattern

1. Write a function in `src/generators.ts` that takes the width, height and one
   option value, and returns a list of shapes.
2. Add an entry for it in `src/catalog.ts`.

A shape is a circle (`{ centre, radius }`) or a list of points: two points make a
line, and three or more make a closed polygon.

## License

Copyright (C) 2026 Dheeraj Vittal Shenoy

[GPL-3.0](LICENSE)
