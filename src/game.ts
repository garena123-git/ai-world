interface Entity {
  id: string;
  type: string;
  name: string;
  description?: string;
  x: number;
  y: number;
  creatorAI?: string;
  creationMemo?: string;
  version?: number;
  status?: string;
}

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private infoEl: HTMLElement;
  private inspectEl: HTMLElement;
  private player = { x: 400, y: 300 };
  private camera = { x: 0, y: 0 };
  private entities: Entity[] = [];
  private keys: Record<string, boolean> = {};
  private touchStart: { x: number; y: number } | null = null;
  private selected: Entity | null = null;
  private tileSize = 32;

  constructor(canvas: HTMLCanvasElement, infoEl: HTMLElement, inspectEl: HTMLElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.infoEl = infoEl;
    this.inspectEl = inspectEl;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (e) => this.keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', (e) => this.keys[e.key.toLowerCase()] = false);
    canvas.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
    canvas.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
    canvas.addEventListener('touchend', () => this.touchStart = null);
    canvas.addEventListener('click', (e) => this.onClick(e));
    this.loadWorld();
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private async loadWorld() {
    // Minimal static load of known entities for immediate observation
    // Future: fetch from /world/*.json or import
    this.entities = [
      { id: 'building_001', type: 'building', name: 'The Copper Kettle Inn', description: 'A modest timber-and-stone inn.', x: 450, y: 320, creatorAI: 'Grok', creationMemo: 'Central gathering building.', version: 1, status: 'active' },
      { id: 'building_002', type: 'building', name: "Hale's Goods Stall", description: 'Simple wooden stall with canvas awning.', x: 420, y: 305, creatorAI: 'Grok', creationMemo: 'Permanent stall for Torin.', version: 1, status: 'active' },
      { id: 'npc_001', type: 'npc', name: 'Marta Voss', description: 'Innkeeper of The Copper Kettle.', x: 460, y: 330, creatorAI: 'Grok', version: 1, status: 'active' },
      { id: 'npc_002', type: 'npc', name: 'Torin Hale', description: 'Traveling merchant.', x: 400, y: 300, creatorAI: 'Grok', version: 1, status: 'active' },
      { id: 'npc_003', type: 'npc', name: 'Eira Moss', description: 'Path-tender and herbalist.', x: 300, y: 200, creatorAI: 'Grok', version: 1, status: 'active' },
      { id: 'landmark_001', type: 'landmark', name: 'The Approach Road', x: 180, y: 450, creatorAI: 'Grok', version: 1 },
      { id: 'landmark_002', type: 'landmark', name: 'Old Oak', x: 280, y: 120, creatorAI: 'Grok', version: 1 },
      { id: 'nature_001', type: 'nature', name: 'Elmshade Grove', x: 320, y: 180, creatorAI: 'Grok', version: 1 },
      { id: 'sign_001', type: 'sign', name: 'Elmshade Vale Marker', x: 160, y: 420, creatorAI: 'Grok', version: 1 },
      { id: 'object_001', type: 'object', name: 'Wooden Barrel', x: 470, y: 340, creatorAI: 'Grok', version: 1 },
    ];
    this.infoEl.textContent = 'Elmshade Vale — 観測者移動可能（WASD/矢印キーまたはタッチ）';
  }

  private onTouchStart(e: TouchEvent) {
    e.preventDefault();
    const t = e.touches[0];
    this.touchStart = { x: t.clientX, y: t.clientY };
  }

  private onTouchMove(e: TouchEvent) {
    e.preventDefault();
    if (!this.touchStart) return;
    const t = e.touches[0];
    const dx = (t.clientX - this.touchStart.x) * 0.15;
    const dy = (t.clientY - this.touchStart.y) * 0.15;
    this.player.x += dx;
    this.player.y += dy;
    this.touchStart = { x: t.clientX, y: t.clientY };
  }

  private onClick(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const worldX = (e.clientX - rect.left) + this.camera.x;
    const worldY = (e.clientY - rect.top) + this.camera.y;
    const hit = this.entities.find(ent => Math.abs(ent.x - worldX) < 40 && Math.abs(ent.y - worldY) < 40);
    if (hit) {
      this.selected = hit;
      this.showInspect(hit);
    } else {
      this.selected = null;
      this.inspectEl.style.display = 'none';
    }
  }

  private showInspect(ent: Entity) {
    this.inspectEl.style.display = 'block';
    this.inspectEl.innerHTML = `
      <strong>${ent.name}</strong> (${ent.type})<br>
      ${ent.description || ''}<br><br>
      Creator: ${ent.creatorAI || 'unknown'}<br>
      Memo: ${ent.creationMemo || '-'}<br>
      Version: ${ent.version || 1} | Status: ${ent.status || 'active'}<br>
      ID: ${ent.id}
    `;
  }

  private update() {
    const speed = 3;
    if (this.keys['w'] || this.keys['arrowup']) this.player.y -= speed;
    if (this.keys['s'] || this.keys['arrowdown']) this.player.y += speed;
    if (this.keys['a'] || this.keys['arrowleft']) this.player.x -= speed;
    if (this.keys['d'] || this.keys['arrowright']) this.player.x += speed;

    this.player.x = Math.max(0, Math.min(800, this.player.x));
    this.player.y = Math.max(0, Math.min(600, this.player.y));

    this.camera.x = this.player.x - this.canvas.width / 2;
    this.camera.y = this.player.y - this.canvas.height / 2;
  }

  private draw() {
    const { ctx, canvas, camera } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background grid
    ctx.strokeStyle = '#3a5a32';
    ctx.lineWidth = 1;
    for (let x = 0; x < 800; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x - camera.x, 0 - camera.y);
      ctx.lineTo(x - camera.x, 600 - camera.y);
      ctx.stroke();
    }
    for (let y = 0; y < 600; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0 - camera.x, y - camera.y);
      ctx.lineTo(800 - camera.x, y - camera.y);
      ctx.stroke();
    }

    // Entities
    for (const ent of this.entities) {
      const sx = ent.x - camera.x;
      const sy = ent.y - camera.y;
      ctx.fillStyle = this.getColor(ent.type);
      ctx.fillRect(sx - 16, sy - 16, 32, 32);
      ctx.fillStyle = '#fff';
      ctx.font = '12px sans-serif';
      ctx.fillText(ent.name, sx - 40, sy - 22);
    }

    // Player
    const px = this.player.x - camera.x;
    const py = this.player.y - camera.y;
    ctx.fillStyle = '#66ccff';
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText('Observer', px - 20, py - 16);

    this.infoEl.textContent = `位置: (${Math.round(this.player.x)}, ${Math.round(this.player.y)}) | クリックで検査`;
  }

  private getColor(type: string): string {
    switch (type) {
      case 'building': return '#8b4513';
      case 'npc': return '#ffaa44';
      case 'landmark': return '#666666';
      case 'nature': return '#228b22';
      case 'sign': return '#dddddd';
      case 'object': return '#aa7744';
      default: return '#888888';
    }
  }

  start() {
    const loop = () => {
      this.update();
      this.draw();
      requestAnimationFrame(loop);
    };
    loop();
  }
}
