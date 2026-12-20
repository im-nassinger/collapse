import type { Tile } from './Tile.ts';

// Corridors one cell wide and rectangular rooms with doors. '#' is wall, '.' is floor.
// Weights favor solid rock and long corridors, so maps do not turn into one big maze.
export const dungeonTiles: Tile[] = [
    { id: 'rock', weight: 5, pattern: ['###', '###', '###'] },
    { id: 'deadEnd', weight: 0.2, rotate: true, pattern: ['#.#', '#.#', '###'] },
    { id: 'corridor', weight: 1.6, rotate: true, pattern: ['#.#', '#.#', '#.#'] },
    { id: 'bend', weight: 1.2, rotate: true, pattern: ['#.#', '#..', '###'] },
    { id: 'fork', weight: 0.5, rotate: true, pattern: ['#.#', '...', '###'] },
    { id: 'crossing', weight: 0.25, pattern: ['#.#', '...', '#.#'] },
    { id: 'roomFloor', weight: 1.2, pattern: ['...', '...', '...'] },
    { id: 'roomWall', weight: 1.2, rotate: true, pattern: ['###', '...', '...'] },
    { id: 'roomDoor', weight: 0.35, rotate: true, pattern: ['#.#', '...', '...'] },
    { id: 'roomCorner', weight: 0.5, rotate: true, pattern: ['###', '#..', '#..'] },
];
