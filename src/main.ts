import { Game } from './game';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const infoEl = document.getElementById('info')!;
const inspectEl = document.getElementById('inspect')!;

const game = new Game(canvas, infoEl, inspectEl);
game.start();
