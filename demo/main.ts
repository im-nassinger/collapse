import { Solver } from '../src/index.ts';
import { drawSolver } from './drawSolver.ts';
import type { BoardLayout } from './drawSolver.ts';
import { TILE_SETS } from './tileSets.ts';
import type { TileSet } from './tileSets.ts';

const TARGET_CELL_SIZE = 28;
const BUILD_SECONDS = 4;
const HOLD_FINISHED_MS = 2500;
const FLASH_FADE = 0.86;

const canvas = document.querySelector<HTMLCanvasElement>('#stage')!;
const setButtons = document.querySelector<HTMLElement>('#sets')!;
const statsLine = document.querySelector<HTMLElement>('#stats')!;
const context = canvas.getContext('2d')!;

let currentSet = TILE_SETS[0];
let seed = 1;
let solver = createSolver();
let layout: BoardLayout = { cellSize: TARGET_CELL_SIZE, offsetX: 0, offsetY: 0 };
let flash = new Float32Array(0);
let finishedAt = 0;

function createSolver() {
    const width = Math.max(4, Math.floor(canvas.clientWidth / TARGET_CELL_SIZE));
    const height = Math.max(4, Math.floor(canvas.clientHeight / TARGET_CELL_SIZE));

    return new Solver({ width, height, tiles: currentSet.tiles, seed, border: currentSet.border });
}

function rebuild() {
    seed++;
    solver = createSolver();
    flash = new Float32Array(solver.width * solver.height);
    finishedAt = 0;
    fitLayout();
}

function fitLayout() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const cellSize = Math.floor(Math.min(width / solver.width, height / solver.height));
    const offsetX = (width - cellSize * solver.width) / 2;
    const offsetY = (height - cellSize * solver.height) / 2;

    layout = { cellSize, offsetX, offsetY };
}

function resize() {
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * pixelRatio);
    canvas.height = Math.round(canvas.clientHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    rebuild();
}

function selectSet(tileSet: TileSet) {
    currentSet = tileSet;
    renderButtons();
    rebuild();
}

function renderButtons() {
    const buttons = TILE_SETS.map(tileSet => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = tileSet.name;
        button.classList.toggle('active', tileSet === currentSet);
        button.addEventListener('click', () => selectSet(tileSet));

        return button;
    });

    setButtons.replaceChildren(...buttons);
}

function advance(now: number) {
    if (solver.done) {
        if (finishedAt === 0) finishedAt = now;

        const heldMs = now - finishedAt;
        if (heldMs > HOLD_FINISHED_MS) rebuild();

        return;
    }

    // About BUILD_SECONDS per map at 60 frames a second, whatever the map size.
    const cellCount = solver.width * solver.height;
    const stepsPerFrame = Math.ceil(cellCount / (BUILD_SECONDS * 60));

    for (let i = 0; i < stepsPerFrame; i++) {
        const restartsBefore = solver.restarts;
        solver.step();

        if (solver.restarts > restartsBefore) {
            flash.fill(0);
            continue;
        }

        if (solver.lastCollapsed >= 0) flash[solver.lastCollapsed] = 1;
    }
}

function frame(now: number) {
    advance(now);

    for (let i = 0; i < flash.length; i++) {
        flash[i] *= FLASH_FADE;
    }

    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    drawSolver(context, solver, currentSet, layout, flash);

    const settled = solver.cells.filter(cellOptions => cellOptions.length === 1).length;
    statsLine.textContent = `seed ${seed}, ${settled} of ${solver.cells.length} cells settled, ${solver.tiles.length} tiles, ${solver.restarts} restarts`;

    requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', rebuild);

// Watches the canvas, not the window: the header changes height when the web font loads.
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(canvas);

renderButtons();
requestAnimationFrame(frame);
