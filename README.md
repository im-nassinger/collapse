# @nassinger/collapse

Wave function collapse for tile maps, in plain TypeScript with no dependencies. Give it a set of tiles and which edges fit together, and it fills a grid with a map that follows those rules. It can run one step at a time, so you can watch the map build itself.

[Live demo](https://nassinger.com/#lab) | [npm](https://www.npmjs.com/package/@nassinger/collapse)

## Install

```sh
npm install @nassinger/collapse
```

## Quick start

```ts
import { Solver, dungeonTiles, toRows } from '@nassinger/collapse';

const solver = new Solver({ width: 12, height: 8, tiles: dungeonTiles, seed: 42, border: '#' });

// All at once
const map = solver.run(); // rows of indices into solver.tiles
const rows = toRows(map, solver.tiles); // ['#########', '#...#.#.#', ...]

// Or one cell per frame, for an animation
function frame() {
  if (!solver.done) solver.step();
  draw(solver.cells); // each cell: the tiles it could still become
  requestAnimationFrame(frame);
}
frame();
```

## Defining tiles

A tile is a small square picture, one string per row. Two tiles fit side by side when the edges that touch are the same.

```ts
const tiles = [
  { id: 'rock',     weight: 5,               pattern: ['###', '###', '###'] },
  { id: 'corridor', weight: 2, rotate: true, pattern: ['#.#', '#.#', '#.#'] },
  { id: 'bend',     weight: 1, rotate: true, pattern: ['#.#', '#..', '###'] },
];
```

- `weight` makes a tile more or less likely (default 1).
- `rotate: true` adds the 90, 180 and 270 degree versions. Each gets the full weight. Rotations that look the same are added once.
- Any characters work. `#` and `.` are what [@nassinger/raycaster](https://github.com/im-nassinger/raycaster) reads as wall and floor.

`dungeonTiles` is a ready set: rock, corridors, bends, forks, crossings, and rectangular rooms with walls, corners and doors.

`circuitTiles` is a circuit board: `=` traces with bends, tees and crossings, `o` vias where a trace ends, and `C` chips of any size with pins on their edges. Use `border: '.'` so no trace runs off the board.

## Walking the map in the raycaster

```ts
import { GridMap } from '@nassinger/raycaster';

const map = GridMap.fromStrings(toRows(solver.run(), solver.tiles));
```

## API

| Call | What it does |
| --- | --- |
| `new Solver({ width, height, tiles, seed?, border? })` | Sets up a grid where every cell can still be any tile. `border: '#'` keeps the outside edge closed. |
| `solver.step()` | Settles one cell and removes options from its neighbors. |
| `solver.run()` | Steps until finished and returns the map. |
| `solver.map()` | The map so far. Unsettled cells are -1. |
| `solver.cells` | For each cell, the indices into `solver.tiles` it could still become. |
| `solver.done`, `solver.restarts`, `solver.lastCollapsed` | State you can read to draw progress. |
| `solver.tiles` | Every placeable tile (rotations included), with its `id`, `pattern`, `weight` and `edges`. |
| `toRows(map, tiles)` | The map as text rows. Neighbors share their touching edge, so 3 x 3 tiles take 2 rows and columns each, plus one. |
| `expandTiles(tiles)` | The rotation step on its own. |
| `dungeonTiles`, `circuitTiles` | Ready tile sets. |

## How it works

1. **Start open.** Every cell keeps a list of tiles it could still become.
2. **Collapse.** Pick the cell with the fewest options left, and choose one of its tiles at random (weighted).
3. **Propagate.** Remove options from the neighbors that no longer fit, and keep spreading while anything changes.
4. **Repeat** until every cell has one tile. If a cell ends up with no options, start over. That is simpler than backtracking and works well on small maps.

The same seed always builds the same map.

Not guaranteed: that every part of the map is reachable. A room can come out with no door.

## Demo

`npm run demo` opens the demo page on port 8094: the map builds cell by cell, with four tile sets (Dungeon, Halls, Maze, Circuit). Tap to build a new map.

## License

MIT
