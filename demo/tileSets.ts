import { circuitTiles, dungeonTiles } from '../src/index.ts';
import type { Tile } from '../src/index.ts';

export type TileSet = {
    name: string;
    tiles: Tile[];
    border: string;
    // The color for one pattern character of a tile, or undefined to leave it dark.
    colorOf: (tileId: string, pixel: string) => string | undefined;
};

const ROOM_IDS = ['roomFloor', 'roomWall', 'roomDoor', 'roomCorner'];

const ROOM_COLOR = '#ff6b9a';
const CORRIDOR_COLOR = '#9a86ff';
const CIRCUIT_COLORS: Record<string, string> = { '=': '#c98d3f', 'o': '#f0c070', 'C': '#4a4f58' };

function isRoomTile(tile: Tile) {
    return ROOM_IDS.includes(tile.id);
}

function dungeonColor(tileId: string, pixel: string) {
    if (pixel !== '.') return undefined;
    if (ROOM_IDS.includes(tileId)) return ROOM_COLOR;

    return CORRIDOR_COLOR;
}

function circuitColor(_tileId: string, pixel: string) {
    return CIRCUIT_COLORS[pixel];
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
    { name: 'Dungeon', tiles: dungeonTiles, border: '#', colorOf: dungeonColor },
    { name: 'Halls', tiles: reweigh({ rock: 2, roomFloor: 4, roomWall: 2, roomDoor: 0.6 }), border: '#', colorOf: dungeonColor },
    { name: 'Maze', tiles: corridorTiles.map(tile => ({ ...tile, weight: tile.id === 'rock' ? 0.3 : tile.weight })), border: '#', colorOf: dungeonColor },
    { name: 'Circuit', tiles: circuitTiles, border: '.', colorOf: circuitColor },
];

