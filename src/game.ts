interface WorldRecord {
  [key: string]: unknown;
}

interface Entity extends WorldRecord {
  id: string;
  type: string;
  name: string;
  x: number;
  y: number;
}

interface WorldBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const worldFiles = import.meta.glob('../world/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

function isRecord(value: unknown): value is WorldRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function displayValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => displayValue(item)).filter(Boolean).join(', ');
  }
  if (isRecord(value)) {
    return Object.entries(value)
      .map(([key, item]) => key + ': ' + displayValue(item))
      .filter((item) => !item.endsWith(': '))
      .join(' / ');
  }
  return '';
}

function getNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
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
  private pointerStart: { x: number; y: number } | null = null;
  private suppressNextClick = false;
  private regionId = '';
  private regionName = 'AI WORLD';
  private worldBounds: WorldBounds = { minX: 0, minY: 0, maxX: 800, maxY: 600 };

  constructor(canvas: HTMLCanvasElement, infoEl: HTMLElement, inspectEl: HTMLElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.infoEl = infoEl;
    this.inspectEl = inspectEl;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      this.keys[key] = true;
      if (key.startsWith('arrow')) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.keys[event.key.toLowerCase()] = false;
    });
    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    canvas.addEventListener('pointermove', (event) => this.onPointerMove(event));
    canvas.addEventListener('pointerup', (event) => this.onPointerEnd(event));
    canvas.addEventListener('pointercancel', (event) => this.onPointerEnd(event));
    canvas.addEventListener('click', (event) => this.onClick(event));
    this.loadWorld();
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private loadWorld() {
    const records = Object.values(worldFiles).filter(isRecord);
    const region = records.find((record) => record.type === 'region' && isRecord(record.location));
    const regionLocation = region && isRecord(region.location) ? region.location : {};
    const bounds = isRecord(regionLocation.bounds) ? regionLocation.bounds : {};

    this.regionId = typeof region?.id === 'string' ? region.id : '';
    this.regionName = typeof region?.name === 'string' ? region.name : 'AI WORLD';
    this.worldBounds = {
      minX: getNumber(bounds.minX, 0),
      minY: getNumber(bounds.minY, 0),
      maxX: getNumber(bounds.maxX, 800),
      maxY: getNumber(bounds.maxY, 600),
    };

    this.entities = records
      .filter((record) => record.type !== 'region')
      .map((record): Entity | null => {
        const location = isRecord(record.location) ? record.location : null;
        if (!location || typeof location.x !== 'number' || typeof location.y !== 'number') return null;
        if (record.status === 'archived') return null;
        if (
          this.regionId &&
          typeof location.regionId === 'string' &&
          location.regionId !== this.regionId
        ) {
          return null;
        }

        return {
          ...record,
          id: typeof record.id === 'string' ? record.id : 'unknown',
          type: typeof record.type === 'string' ? record.type : 'unknown',
          name: typeof record.name === 'string' ? record.name : 'Unnamed entity',
          x: location.x,
          y: location.y,
        } as Entity;
      })
      .filter((entity): entity is Entity => entity !== null);

    this.player.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, 400));
    this.player.y = Math.max(this.worldBounds.minY, Math.min(this.worldBounds.maxY, 300));
    this.infoEl.textContent =
      this.regionName + ' — ' + this.entities.length + '件のエンティティを読み込みました';
  }

  private onPointerDown(event: PointerEvent) {
    this.pointerStart = { x: event.clientX, y: event.clientY };
    this.suppressNextClick = false;
    this.canvas.setPointerCapture(event.pointerId);
  }

  private onPointerMove(event: PointerEvent) {
    if (!this.pointerStart || event.buttons === 0) return;
    const rawDx = event.clientX - this.pointerStart.x;
    const rawDy = event.clientY - this.pointerStart.y;
    if (Math.abs(rawDx) + Math.abs(rawDy) > 8) this.suppressNextClick = true;
    const dx = rawDx * 0.15;
    const dy = rawDy * 0.15;
    this.player.x += dx;
    this.player.y += dy;
    this.pointerStart = { x: event.clientX, y: event.clientY };
  }

  private onPointerEnd(event: PointerEvent) {
    this.pointerStart = null;
    if (this.canvas.hasPointerCapture(event.pointerId)) {
      this.canvas.releasePointerCapture(event.pointerId);
    }
  }

  private onClick(event: MouseEvent) {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const worldX = event.clientX - rect.left + this.camera.x;
    const worldY = event.clientY - rect.top + this.camera.y;
    let nearest: Entity | null = null;
    let nearestDistance = 42 * 42;

    for (const entity of this.entities) {
      const dx = entity.x - worldX;
      const dy = entity.y - worldY;
      const distance = dx * dx + dy * dy;
      if (distance <= nearestDistance) {
        nearest = entity;
        nearestDistance = distance;
      }
    }

    if (nearest) {
      this.showInspect(nearest);
    } else {
      this.inspectEl.style.display = 'none';
    }
  }

  private addInspectField(label: string, value: unknown) {
    const text = displayValue(value);
    if (!text) return;
    const row = document.createElement('div');
    row.className = 'inspect-row';
    const labelEl = document.createElement('strong');
    labelEl.textContent = label + ': ';
    const valueEl = document.createElement('span');
    valueEl.textContent = text;
    row.append(labelEl, valueEl);
    this.inspectEl.append(row);
  }

  private showInspect(entity: Entity) {
    this.inspectEl.replaceChildren();
    this.inspectEl.style.display = 'block';

    const title = document.createElement('div');
    title.className = 'inspect-title';
    title.textContent = entity.name;
    this.inspectEl.append(title);

    this.addInspectField('種類', entity.type);
    this.addInspectField('説明', entity.description);
    this.addInspectField('作成AI', entity.creatorAI);
    this.addInspectField('作成理由', entity.creationMemo);
    this.addInspectField('作成日時', entity.createdAt);
    this.addInspectField('バージョン', entity.version);
    this.addInspectField('状態', entity.status);
    this.addInspectField('ID', entity.id);
    this.addInspectField('座標', entity.x + ', ' + entity.y);

    for (const field of [
      'occupation',
      'species',
      'ageCategory',
      'personality',
      'appearance',
      'architecture',
      'openingHours',
      'text',
      'tier',
      'time',
      'cause',
      'consequences',
      'historicalSignificance',
      'participants',
      'relatedEntities',
      'tags',
      'relations',
    ]) {
      this.addInspectField(field, entity[field]);
    }
  }

  private update() {
    const speed = 3;
    if (this.keys.w || this.keys.arrowup) this.player.y -= speed;
    if (this.keys.s || this.keys.arrowdown) this.player.y += speed;
    if (this.keys.a || this.keys.arrowleft) this.player.x -= speed;
    if (this.keys.d || this.keys.arrowright) this.player.x += speed;

    this.player.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, this.player.x));
    this.player.y = Math.max(this.worldBounds.minY, Math.min(this.worldBounds.maxY, this.player.y));
    this.camera.x = this.player.x - this.canvas.width / 2;
    this.camera.y = this.player.y - this.canvas.height / 2;
  }

  private draw() {
    const { ctx, canvas, camera } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#3a5a32';
    ctx.lineWidth = 1;
    for (let x = this.worldBounds.minX; x <= this.worldBounds.maxX; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x - camera.x, this.worldBounds.minY - camera.y);
      ctx.lineTo(x - camera.x, this.worldBounds.maxY - camera.y);
      ctx.stroke();
    }
    for (let y = this.worldBounds.minY; y <= this.worldBounds.maxY; y += 64) {
      ctx.beginPath();
      ctx.moveTo(this.worldBounds.minX - camera.x, y - camera.y);
      ctx.lineTo(this.worldBounds.maxX - camera.x, y - camera.y);
      ctx.stroke();
    }

    for (const entity of this.entities) {
      const sx = entity.x - camera.x;
      const sy = entity.y - camera.y;
      ctx.fillStyle = this.getColor(entity.type);

      if (entity.type === 'npc') {
        ctx.beginPath();
        ctx.arc(sx, sy, 13, 0, Math.PI * 2);
        ctx.fill();
      } else if (entity.type === 'nature') {
        ctx.beginPath();
        ctx.arc(sx, sy, 23, 0, Math.PI * 2);
        ctx.fill();
      } else if (entity.type === 'event') {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 15);
        ctx.lineTo(sx + 15, sy);
        ctx.lineTo(sx, sy + 15);
        ctx.lineTo(sx - 15, sy);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(sx - 14, sy - 14, 28, 28);
      }

      ctx.fillStyle = '#fff';
      ctx.font = '12px sans-serif';
      ctx.fillText(entity.name, sx - 40, sy - 22);
    }

    const px = this.player.x - camera.x;
    const py = this.player.y - camera.y;
    ctx.fillStyle = '#66ccff';
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText('Observer', px - 20, py - 16);

    this.infoEl.textContent =
      this.regionName +
      ' | 観測者 (' +
      Math.round(this.player.x) +
      ', ' +
      Math.round(this.player.y) +
      ') | ' +
      this.entities.length +
      '件 | タップで検査';
  }

  private getColor(type: string): string {
    switch (type) {
      case 'building': return '#8b4513';
      case 'npc': return '#ffaa44';
      case 'landmark': return '#777777';
      case 'nature': return '#228b22';
      case 'sign': return '#dddddd';
      case 'object': return '#aa7744';
      case 'event': return '#e8cf65';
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
