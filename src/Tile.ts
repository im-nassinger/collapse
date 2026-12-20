// A tile is a small square picture, one string per row, like ['#.#', '#.#', '#.#'].
// Two tiles fit side by side when the rows or columns that touch are the same.
export type Tile = {
    id: string;
    pattern: string[];
    weight?: number;
    rotate?: boolean;
};
