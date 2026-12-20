import type { Solver } from '../src/index.ts';
import { isRoomTile } from './tileSets.ts';

export type BoardLayout = {
    cellSize: number;
    offsetX: number;
    offsetY: number;
};

const ROOM_COLOR = '#ff6b9a';
const CORRIDOR_COLOR = '#9a86ff';
const UNDECIDED_COLOR = '#3a3150';

// Settled cells draw their pattern ('.' is floor), unsettled cells a dot that shrinks as options run out.
// flash holds a 0 to 1 glow per cell, for the cells that just settled.
export function drawSolver(context: CanvasRenderingContext2D, solver: Solver, layout: BoardLayout, flash: Float32Array) {
    const { cellSize, offsetX, offsetY } = layout;
    const cells = solver.cells;

    for (let cell = 0; cell < cells.length; cell++) {
        const left = offsetX + (cell % solver.width) * cellSize;
        const top = offsetY + Math.floor(cell / solver.width) * cellSize;
        const cellOptions = cells[cell];

        if (cellOptions.length > 1) {
            const share = cellOptions.length / solver.tiles.length;
            drawDot(context, left + cellSize / 2, top + cellSize / 2, 1 + share * cellSize * 0.12);
        } else {
            drawPattern(context, solver, cellOptions[0], left, top, cellSize);
        }

        if (flash[cell] > 0.05) {
            context.fillStyle = `rgba(200, 255, 77, ${flash[cell] * 0.6})`;
            context.fillRect(left + 1, top + 1, cellSize - 2, cellSize - 2);
        }
    }
}

function drawDot(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
    context.fillStyle = UNDECIDED_COLOR;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
}

function drawPattern(context: CanvasRenderingContext2D, solver: Solver, tileIndex: number, left: number, top: number, cellSize: number) {
    const tile = solver.tiles[tileIndex];
    const pixelSize = cellSize / tile.pattern.length;
    const color = isRoomTile(tile) ? ROOM_COLOR : CORRIDOR_COLOR;

    context.fillStyle = color;

    tile.pattern.forEach((row, patternY) => {
        for (let patternX = 0; patternX < row.length; patternX++) {
            if (row[patternX] !== '.') continue;

            // A hair of overlap hides the seams between pixels.
            const x = left + patternX * pixelSize;
            const y = top + patternY * pixelSize;
            context.fillRect(x, y, pixelSize + 0.5, pixelSize + 0.5);
        }
    });
}
