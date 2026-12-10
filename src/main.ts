import { Game } from './game';
import { Journal } from './journal';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const infoEl = document.getElementById('info')!;
const inspectEl = document.getElementById('inspect')!;

const journal = new Journal(
  document.getElementById('journal-toggle') as HTMLButtonElement,
  document.getElementById('journal')!,
  document.getElementById('journal-content')!,
  document.getElementById('journal-history') as HTMLButtonElement,
  document.getElementById('journal-diary') as HTMLButtonElement,
  document.getElementById('journal-close') as HTMLButtonElement,
);

const game = new Game(canvas, infoEl, inspectEl, (entityId) => journal.showForEntity(entityId));
document.getElementById('zoom-in')?.addEventListener('click', () => game.zoomBy(1.35));
document.getElementById('zoom-out')?.addEventListener('click', () => game.zoomBy(1 / 1.35));
document.getElementById('zoom-reset')?.addEventListener('click', () => game.resetZoom());
const pixelToggle = document.getElementById('pixel-toggle') as HTMLButtonElement;
pixelToggle?.addEventListener('click', () => game.togglePixelMode(pixelToggle));
game.start();
