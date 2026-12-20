import type { Tile } from './Tile.ts';
import type { TileVariant } from './TileVariant.ts';

// Turns the tile list into everything the solver can place, adding rotations where asked.
// Rotations that look the same as one already added (a cross, a solid block) are skipped.
export function expandTiles(tiles: Tile[]) {
    const variants: TileVariant[] = [];
    const seenPatterns = new Set<string>();

    for (const tile of tiles) {
        checkPattern(tile);

        const rotationCount = tile.rotate ? 4 : 1;
        let pattern = tile.pattern;

        for (let rotation = 0; rotation < rotationCount; rotation++) {
            const key = pattern.join('/');

            if (!seenPatterns.has(key)) {
                seenPatterns.add(key);
                variants.push(createVariant(tile, pattern, rotation));
            }

            pattern = rotateClockwise(pattern);
        }
    }

    return variants;
}

function createVariant(tile: Tile, pattern: string[], rotation: number): TileVariant {
    const size = pattern.length;
    const up = pattern[0];
    const down = pattern[size - 1];
    const left = readColumn(pattern, 0);
    const right = readColumn(pattern, size - 1);

    return {
        id: tile.id,
        rotation,
        pattern,
        weight: tile.weight ?? 1,
        edges: [up, right, down, left],
    };
}

function readColumn(pattern: string[], x: number) {
    let column = '';

    for (const row of pattern) {
        column += row[x];
    }

    return column;
}

function rotateClockwise(pattern: string[]) {
    const size = pattern.length;
    const rotated: string[] = [];

    for (let y = 0; y < size; y++) {
        let row = '';

        for (let x = 0; x < size; x++) {
            row += pattern[size - 1 - x][y];
        }

        rotated.push(row);
    }

    return rotated;
}

function checkPattern(tile: Tile) {
    const size = tile.pattern.length;
    const isSquare = tile.pattern.every(row => row.length === size);

    if (size < 2 || !isSquare) {
        throw new Error(`Tile "${tile.id}" needs a square pattern of at least 2 x 2.`);
    }
}
