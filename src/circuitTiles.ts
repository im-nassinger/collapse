import type { Tile } from './Tile.ts';

// A circuit board. '.' is bare board, '=' is a copper trace, 'o' is a via (a trace ends in a hole),
// 'C' is a chip. Chips are rectangles built from interior, edge and corner tiles; edges and corners
// carry the pins, where a trace leaves the chip. Use border '.' so no trace runs off the board.
export const circuitTiles: Tile[] = [
    { id: 'board', weight: 6, pattern: ['...', '...', '...'] },
    { id: 'trace', weight: 2.5, rotate: true, pattern: ['.=.', '.=.', '.=.'] },
    { id: 'bend', weight: 1.4, rotate: true, pattern: ['.=.', '.==', '...'] },
    { id: 'tee', weight: 0.3, rotate: true, pattern: ['.=.', '===', '...'] },
    { id: 'cross', weight: 0.1, pattern: ['.=.', '===', '.=.'] },
    { id: 'via', weight: 0.5, rotate: true, pattern: ['.=.', '.o.', '...'] },
    { id: 'chip', weight: 1.2, pattern: ['CCC', 'CCC', 'CCC'] },
    { id: 'chipPin', weight: 3, rotate: true, pattern: ['CCC', 'CCC', '.=.'] },
    { id: 'chipSide', weight: 1, rotate: true, pattern: ['CCC', 'CCC', '...'] },
    { id: 'chipCorner', weight: 0.6, rotate: true, pattern: ['CC.', 'CC=', '.=.'] },
    { id: 'chipCornerPin', weight: 0.5, rotate: true, pattern: ['CC.', 'CC=', '...'] },
    { id: 'chipCornerPinFlip', weight: 0.5, rotate: true, pattern: ['CC.', 'CC.', '.=.'] },
    { id: 'chipCornerBare', weight: 0.3, rotate: true, pattern: ['CC.', 'CC.', '...'] },
];
