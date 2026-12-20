import type { TileVariant } from './TileVariant.ts';

// Draws a finished map as text rows, one character per pattern pixel.
// Neighbors share their touching edge (it is the same on both sides), so it is drawn once:
// a map of 5 x 5 tiles with 3 x 3 patterns gives 11 x 11 characters.
// The dungeon tiles give '#' and '.', which @nassinger/raycaster's GridMap.fromStrings reads as walls and floor.
export function toRows(map: number[][], tiles: TileVariant[]) {
    const tileSize = tiles[0].pattern.length;
    const step = tileSize - 1;
    const rows: string[] = [];

    for (let mapY = 0; mapY < map.length; mapY++) {
        const isLastMapRow = mapY === map.length - 1;
        const patternRowCount = isLastMapRow ? tileSize : step;

        for (let patternY = 0; patternY < patternRowCount; patternY++) {
            rows.push(buildRow(map[mapY], tiles, patternY));
        }
    }

    return rows;
}

function buildRow(mapRow: number[], tiles: TileVariant[], patternY: number) {
    let row = '';

    for (let mapX = 0; mapX < mapRow.length; mapX++) {
        const tile = tiles[mapRow[mapX]];
        const patternRow = tile.pattern[patternY];
        const isLastMapColumn = mapX === mapRow.length - 1;

        if (isLastMapColumn) {
            row += patternRow;
        } else {
            row += patternRow.slice(0, -1);
        }
    }

    return row;
}
