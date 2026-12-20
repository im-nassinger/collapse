# @nassinger/collapse

Wave function collapse for tile maps, in plain TypeScript with no dependencies. Give it a set of tiles and which edges fit together, and it fills a grid with a map that follows those rules. It can run one step at a time, so you can watch the map build itself.

[Live demo](https://nassinger.com/#lab) | [npm](https://www.npmjs.com/package/@nassinger/collapse)

> Status: in development. The API below is the plan and may change before 1.0.

## Install

```sh
npm install @nassinger/collapse
```

## Quick start

```ts
import { Solver, dungeonTiles } from '@nassinger/collapse';

const solver = new Solver({ width: 24, height: 16, tiles: dungeonTiles, seed: 42 });

// All at once
const map = solver.run(); // number[][] of tile ids

// Or one cell per frame, for an animation
function frame() {
  if (!solver.done) solver.step();
  draw(solver.cells); // each cell: its tile, or the list of tiles still possible
  requestAnimationFrame(frame);
}
frame();
```

## Defining tiles

Each tile lists a socket for each of its four edges. Two tiles can sit next to each other when the touching edges have the same socket.

```ts
const tiles = [
  { id: 'floor',    edges: ['open', 'open', 'open', 'open'], weight: 4 },
  { id: 'wall',     edges: ['wall', 'wall', 'wall', 'wall'], weight: 2 },
  { id: 'corridor', edges: ['wall', 'open', 'wall', 'open'], rotate: true },
];
```

`rotate: true` adds the 90, 180 and 270 degree versions of a tile for you.

## API

| Call | What it does |
| --- | --- |
| `new Solver({ width, height, tiles, seed })` | Sets up a grid where every cell can still be any tile. |
| `solver.step()` | Collapses one cell and spreads the result to its neighbors. |
| `solver.run()` | Steps until finished and returns the map. |
| `solver.done`, `solver.cells` | State you can read to draw progress. |
| `toGridMap(map)` | Turns a dungeon into walls and floor for [@nassinger/raycaster](https://github.com/im-nassinger/raycaster). |

## How it works

1. **Start open.** Every cell keeps a list of tiles it could still become.
2. **Collapse.** Pick the cell with the fewest options left, and choose one of its tiles at random (weighted).
3. **Propagate.** Remove options from the neighbors that no longer fit, and keep spreading while anything changes.
4. **Repeat** until every cell has one tile. If a cell ends up with no options, start over with the next seed. That is simpler than backtracking and works well on small maps.

## License

MIT
