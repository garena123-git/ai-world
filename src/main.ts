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
game.start();
