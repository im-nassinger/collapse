// One placeable tile: a Tile, or one of its rotations.
// Edges are read in world direction: top and bottom rows left to right, side columns top to bottom.
// So two neighbors fit exactly when the touching edge strings are equal.
export type TileVariant = {
    id: string;
    rotation: number;
    pattern: string[];
    weight: number;
    edges: [up: string, right: string, down: string, left: string];
};
