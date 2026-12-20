import { createRandom } from './createRandom.ts';
import { expandTiles } from './expandTiles.ts';
import type { Tile } from './Tile.ts';
import type { TileVariant } from './TileVariant.ts';

export type SolverOptions = {
    width: number;
    height: number;
    tiles: Tile[];
    seed?: number;
    // Tiles on the outside of the map must show only this character there, e.g. '#' for a closed dungeon.
    border?: string;
};

const STEP_X = [0, 1, 0, -1];
const STEP_Y = [-1, 0, 1, 0];
const MAX_RESTARTS = 1000;

// Wave function collapse. Each cell keeps the list of tiles it could still become,
// and every step settles one cell and removes the options that no longer fit around it.
export class Solver {
    readonly width: number;
    readonly height: number;
    readonly tiles: TileVariant[];
    restarts = 0;
    lastCollapsed = -1;

    private readonly border: string | undefined;
    private readonly random: () => number;
    // fits[direction][tile] holds the tiles that may sit on that side of the tile.
    private readonly fits: Set<number>[][];
    private options: number[][] = [];

    constructor(options: SolverOptions) {
        this.width = options.width;
        this.height = options.height;
        this.border = options.border;
        this.random = createRandom(options.seed ?? 1);
        this.tiles = expandTiles(options.tiles);
        this.fits = buildFits(this.tiles);
        this.reset();
    }

    // For each cell (row by row), the indices into `tiles` it could still become.
    get cells(): readonly (readonly number[])[] {
        return this.options;
    }

    get done() {
        return this.options.every(cellOptions => cellOptions.length === 1);
    }

    reset() {
        this.options = [];
        this.lastCollapsed = -1;

        const allTiles = this.tiles.map((_, index) => index);
        const everyCell: number[] = [];

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const cellOptions = allTiles.filter(tile => this.fitsBorder(tile, x, y));
                this.options.push(cellOptions);
                everyCell.push(this.options.length - 1);
            }
        }

        const isPossible = this.propagate(everyCell);
        if (!isPossible) {
            throw new Error('These tiles cannot fill the map, even before the first step.');
        }
    }

    // Settles one cell. If that leaves some cell with no options, the map starts over.
    step() {
        const cell = this.pickCell();
        if (cell === -1) return;

        const tile = this.pickTile(this.options[cell]);
        this.options[cell] = [tile];
        this.lastCollapsed = cell;

        const isPossible = this.propagate([cell]);
        if (!isPossible) {
            this.restarts++;
            this.reset();
        }
    }

    run() {
        const restartLimit = this.restarts + MAX_RESTARTS;

        while (!this.done) {
            if (this.restarts > restartLimit) {
                throw new Error(`Gave up after ${MAX_RESTARTS} restarts. Try other tiles or a smaller map.`);
            }

            this.step();
        }

        return this.map();
    }

    // The map as rows of indices into `tiles`. Cells that are not settled yet are -1.
    map() {
        const rows: number[][] = [];

        for (let y = 0; y < this.height; y++) {
            const row: number[] = [];

            for (let x = 0; x < this.width; x++) {
                const cellOptions = this.options[y * this.width + x];
                const tile = cellOptions.length === 1 ? cellOptions[0] : -1;
                row.push(tile);
            }

            rows.push(row);
        }

        return rows;
    }

    // The unsettled cell with the fewest options left. Ties are broken at random.
    private pickCell() {
        let fewestOptions = Infinity;
        let candidates: number[] = [];

        for (let cell = 0; cell < this.options.length; cell++) {
            const optionCount = this.options[cell].length;
            if (optionCount <= 1) continue;

            if (optionCount < fewestOptions) {
                fewestOptions = optionCount;
                candidates = [];
            }

            if (optionCount === fewestOptions) {
                candidates.push(cell);
            }
        }

        if (candidates.length === 0) return -1;

        const choice = Math.floor(this.random() * candidates.length);

        return candidates[choice];
    }

    private pickTile(cellOptions: number[]) {
        let totalWeight = 0;

        for (const tile of cellOptions) {
            totalWeight += this.tiles[tile].weight;
        }

        let remaining = this.random() * totalWeight;

        for (const tile of cellOptions) {
            remaining -= this.tiles[tile].weight;
            if (remaining < 0) return tile;
        }

        return cellOptions[cellOptions.length - 1];
    }

    // Removes options from neighbors that no longer fit, and keeps spreading while cells change.
    // Returns false when a cell runs out of options.
    private propagate(changedCells: number[]) {
        const pending = [...changedCells];

        while (pending.length > 0) {
            const cell = pending.pop()!;
            const x = cell % this.width;
            const y = Math.floor(cell / this.width);

            for (let direction = 0; direction < 4; direction++) {
                const neighborX = x + STEP_X[direction];
                const neighborY = y + STEP_Y[direction];
                const isOutside = neighborX < 0 || neighborY < 0 || neighborX >= this.width || neighborY >= this.height;
                if (isOutside) continue;

                const neighbor = neighborY * this.width + neighborX;
                const allowed = this.allowedNextTo(cell, direction);
                const before = this.options[neighbor];
                const after = before.filter(tile => allowed.has(tile));

                if (after.length === 0) return false;
                if (after.length === before.length) continue;

                this.options[neighbor] = after;
                pending.push(neighbor);
            }
        }

        return true;
    }

    private allowedNextTo(cell: number, direction: number) {
        const allowed = new Set<number>();

        for (const tile of this.options[cell]) {
            for (const neighborTile of this.fits[direction][tile]) {
                allowed.add(neighborTile);
            }
        }

        return allowed;
    }

    private fitsBorder(tile: number, x: number, y: number) {
        if (this.border === undefined) return true;

        const [up, right, down, left] = this.tiles[tile].edges;
        const closedEdge = this.border.repeat(up.length);

        if (y === 0 && up !== closedEdge) return false;
        if (x === this.width - 1 && right !== closedEdge) return false;
        if (y === this.height - 1 && down !== closedEdge) return false;
        if (x === 0 && left !== closedEdge) return false;

        return true;
    }
}

function buildFits(tiles: TileVariant[]) {
    const fits: Set<number>[][] = [];

    for (let direction = 0; direction < 4; direction++) {
        const opposite = (direction + 2) % 4;
        const fitsInDirection: Set<number>[] = [];

        for (const tile of tiles) {
            const touchingEdge = tile.edges[direction];
            const neighbors = new Set<number>();

            tiles.forEach((neighborTile, neighborIndex) => {
                if (neighborTile.edges[opposite] === touchingEdge) neighbors.add(neighborIndex);
            });

            fitsInDirection.push(neighbors);
        }

        fits.push(fitsInDirection);
    }

    return fits;
}
