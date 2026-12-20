import { dungeonTiles } from '../src/index.ts';
import type { Tile } from '../src/index.ts';

export type TileSet = {
    name: string;
    tiles: Tile[];
};

const ROOM_IDS = ['roomFloor', 'roomWall', 'roomDoor', 'roomCorner'];

export function isRoomTile(tile: Tile) {
    return ROOM_IDS.includes(tile.id);
}

// The same tiles with other weights give very different maps.
function reweigh(weights: Record<string, number>) {
    return dungeonTiles.map(tile => {
        const weight = weights[tile.id] ?? tile.weight;

        return { ...tile, weight };
    });
}

const corridorTiles = dungeonTiles.filter(tile => !isRoomTile(tile));

export const TILE_SETS: TileSet[] = [
    { name: 'Dungeon', tiles: dungeonTiles },
    { name: 'Halls', tiles: reweigh({ rock: 2, roomFloor: 4, roomWall: 2, roomDoor: 0.6 }) },
    { name: 'Maze', tiles: corridorTiles.map(tile => ({ ...tile, weight: tile.id === 'rock' ? 0.3 : tile.weight })) },
];

