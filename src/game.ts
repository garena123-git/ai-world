import japaneseLocale from '../locales/ja.json';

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

interface LocaleEntity {
  name: string;
  label: string;
  description?: string;
  creationMemo?: string;
  fields?: Record<string, string>;
}

interface LocaleData {
  common: {
    types: Record<string, string>;
    status: Record<string, string>;
    fields: Record<string, string>;
    tags: Record<string, string>;
    relations: Record<string, string>;
  };
  entities: Record<string, LocaleEntity>;
}

const ja = japaneseLocale as unknown as LocaleData;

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
  private displayPositions = new Map<string, { x: number; y: number }>();
  private keys: Record<string, boolean> = {};
  private pointerStart: { x: number; y: number } | null = null;
  private activePointers = new Map<number, { x: number; y: number }>();
  private pinchDistance = 0;
  private pinchMidpoint: { x: number; y: number } | null = null;
  private gestureMoved = false;
  private lastPointerMoveAt = 0;
  private lastTapAt = 0;
  private lastTapPosition: { x: number; y: number } | null = null;
  private inertia = { x: 0, y: 0 };
  private zoom = 1;
  private elapsedMs = 0;
  private pixelSprites: Record<string, HTMLImageElement> = {};
  private readonly minZoom = 0.75;
  private readonly maxZoom = 3.5;
  private suppressNextClick = false;
  private regionId = '';
  private regionName = 'AI WORLD';
  private selectedEntityId = '';
  private onOpenHistory?: (entityId: string) => void;
  private worldBounds: WorldBounds = { minX: 0, minY: 0, maxX: 800, maxY: 600 };

  constructor(canvas: HTMLCanvasElement, infoEl: HTMLElement, inspectEl: HTMLElement, onOpenHistory?: (entityId: string) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.infoEl = infoEl;
    this.inspectEl = inspectEl;
    this.onOpenHistory = onOpenHistory;
    this.loadSprites();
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
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      this.zoomAt(event.clientX, event.clientY, this.zoom * Math.exp(-event.deltaY * 0.0015));
    }, { passive: false });
    this.loadWorld();
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }


  private viewportCenter() {
    return { x: this.canvas.width / 2, y: this.canvas.height / 2 };
  }

  private clampCamera() {
    const visibleWidth = this.canvas.width / this.zoom;
    const visibleHeight = this.canvas.height / this.zoom;
    const maxX = this.worldBounds.maxX - visibleWidth;
    const maxY = this.worldBounds.maxY - visibleHeight;
    this.camera.x = maxX < this.worldBounds.minX
      ? (this.worldBounds.minX + this.worldBounds.maxX - visibleWidth) / 2
      : Math.max(this.worldBounds.minX, Math.min(maxX, this.camera.x));
    this.camera.y = maxY < this.worldBounds.minY
      ? (this.worldBounds.minY + this.worldBounds.maxY - visibleHeight) / 2
      : Math.max(this.worldBounds.minY, Math.min(maxY, this.camera.y));
    this.player.x = this.camera.x + visibleWidth / 2;
    this.player.y = this.camera.y + visibleHeight / 2;
  }

  private zoomAt(clientX: number, clientY: number, requestedZoom: number) {
    const rect = this.canvas.getBoundingClientRect();
    const pointX = clientX - rect.left;
    const pointY = clientY - rect.top;
    const nextZoom = Math.max(this.minZoom, Math.min(this.maxZoom, requestedZoom));
    if (Math.abs(nextZoom - this.zoom) < 0.0001) return;
    const worldX = this.camera.x + pointX / this.zoom;
    const worldY = this.camera.y + pointY / this.zoom;
    this.zoom = nextZoom;
    this.camera.x = worldX - pointX / this.zoom;
    this.camera.y = worldY - pointY / this.zoom;
    this.inertia.x = 0;
    this.inertia.y = 0;
    this.clampCamera();
  }

  public zoomBy(factor: number) {
    const rect = this.canvas.getBoundingClientRect();
    const center = this.viewportCenter();
    this.zoomAt(rect.left + center.x, rect.top + center.y, this.zoom * factor);
  }

  public resetZoom() {
    this.zoomBy(1 / this.zoom);
  }

  private loadSprites() {
    const assets: Record<string, string> = {
      treeOak: new URL('../assets/pixel/nature/tree_oak.webp', import.meta.url).href,
      bush: new URL('../assets/pixel/nature/bush.webp', import.meta.url).href,
      rocks: new URL('../assets/pixel/nature/rocks.webp', import.meta.url).href,
      reeds: new URL('../assets/pixel/nature/reeds.webp', import.meta.url).href,
      flowerBush: new URL('../assets/pixel/nature/flower_bush.webp', import.meta.url).href,
      inn: new URL('../assets/pixel/buildings/inn.webp', import.meta.url).href,
      stall: new URL('../assets/pixel/buildings/stall.webp', import.meta.url).href,
      stable: new URL('../assets/pixel/buildings/stable.webp', import.meta.url).href,
      propsAtlas: new URL('../assets/pixel/objects/props_atlas.webp', import.meta.url).href,
      mapMarkers: new URL('../assets/pixel/ui/map_markers.webp', import.meta.url).href,
      eventMarker: new URL('../assets/pixel/ui/event_marker.webp', import.meta.url).href,
      grassTile: new URL('../assets/pixel/terrain/grass_tile.webp', import.meta.url).href,
      npc_001: new URL('../assets/pixel/npcs/marta.webp', import.meta.url).href,
      npc_002: new URL('../assets/pixel/npcs/torin.webp', import.meta.url).href,
      npc_003: new URL('../assets/pixel/npcs/eira.webp', import.meta.url).href,
      npc_004: new URL('../assets/pixel/npcs/nera.webp', import.meta.url).href,
      object_006: new URL('../assets/pixel/objects/herb_bundle.webp', import.meta.url).href,
      object_007: new URL('../assets/pixel/objects/water_trough.webp', import.meta.url).href,
      object_008: new URL('../assets/pixel/objects/old_oak_offerings.webp', import.meta.url).href,
      object_009: new URL('../assets/pixel/objects/herb_drying_line.webp', import.meta.url).href,
      object_012: new URL('../assets/pixel/objects/travelers_slate.webp', import.meta.url).href,
      sign_001: new URL('../assets/pixel/objects/welcome_sign.webp', import.meta.url).href,
      sign_002: new URL('../assets/pixel/objects/fingerpost.webp', import.meta.url).href,
    };
    for (const [name, source] of Object.entries(assets)) {
      const image = new Image();
      image.src = source;
      this.pixelSprites[name] = image;
    }
  }


  private loadWorld() {
    const records = Object.values(worldFiles).filter(isRecord);
    const region = records.find((record) => record.type === 'region' && isRecord(record.location));
    const regionLocation = region && isRecord(region.location) ? region.location : {};
    const bounds = isRecord(regionLocation.bounds) ? regionLocation.bounds : {};

    this.regionId = typeof region?.id === 'string' ? region.id : '';
    const regionOriginalName = typeof region?.name === 'string' ? region.name : 'AI WORLD';
    this.regionName = ja.entities[this.regionId]?.name
      ? ja.entities[this.regionId].name + '（' + regionOriginalName + '）'
      : regionOriginalName;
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

    this.layoutEntityMarkers();
    this.player.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, 400));
    this.player.y = Math.max(this.worldBounds.minY, Math.min(this.worldBounds.maxY, 300));
    this.infoEl.textContent =
      this.regionName + ' — ' + this.entities.length + '件のエンティティを読み込みました';
  }


  // Marker positions are presentation-only. Canonical world coordinates remain untouched.
  private markerFootprint(entity: Entity): { width: number; height: number } {
    if (entity.type === 'building') return entity.id === 'building_001' ? { width: 164, height: 140 } : entity.id === 'building_003' ? { width: 76, height: 48 } : { width: 64, height: 42 };
    if (entity.type === 'landmark') return entity.id === 'landmark_002' ? { width: 84, height: 80 } : { width: 22, height: 40 };
    if (entity.type === 'sign') return entity.id === 'sign_002' ? { width: 54, height: 58 } : { width: 40, height: 48 };
    if (entity.type === 'npc') return { width: 40, height: 52 };
    if (entity.type === 'event') return { width: 24, height: 24 };
    if (entity.id === 'object_005') return { width: 50, height: 60 };
    if (entity.id === 'object_010') return { width: 34, height: 28 };
    if (entity.id === 'object_007') return { width: 58, height: 40 };
    if (entity.id === 'object_008') return { width: 44, height: 38 };
    if (entity.id === 'object_009') return { width: 58, height: 44 };
    if (entity.id === 'object_011' || entity.id === 'object_012') return { width: 42, height: 40 };
    if (entity.id === 'object_004') return { width: 42, height: 30 };
    if (entity.id === 'object_006') return { width: 34, height: 30 };
    if (entity.id === 'object_002') return { width: 34, height: 22 };
    if (entity.id === 'object_003') return { width: 30, height: 42 };
    if (entity.id === 'object_001') return { width: 28, height: 28 };
    return { width: 22, height: 28 };
  }

  private markerPriority(entity: Entity): number {
    if (entity.type === 'building') return 0;
    if (entity.type === 'landmark') return 1;
    if (entity.type === 'sign') return 2;
    if (entity.type === 'npc') return 3;
    if (entity.type === 'object') return 4;
    if (entity.type === 'event') return 5;
    return 6;
  }

  private layoutEntityMarkers() {
    type MarkerRect = { left: number; top: number; right: number; bottom: number };
    const occupied: MarkerRect[] = [];
    this.displayPositions.clear();
    const ordered = [...this.entities].sort((a, b) =>
      this.markerPriority(a) - this.markerPriority(b) || a.id.localeCompare(b.id),
    );
    const directions = Array.from({ length: 16 }, (_, index) => index * Math.PI / 8);
    const rings = [24, 36, 48, 60, 72, 84, 98, 114, 132, 150];

    for (const entity of ordered) {
      const footprint = this.markerFootprint(entity);
      if (entity.type === 'nature') {
        this.displayPositions.set(entity.id, { x: entity.x, y: entity.y });
        continue;
      }

      const seed = Array.from(entity.id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % directions.length;
      const candidates: Array<{ x: number; y: number }> = [{ x: entity.x, y: entity.y }];
      for (const radius of rings) {
        for (let step = 0; step < directions.length; step++) {
          const angle = directions[(step + seed) % directions.length];
          candidates.push({
            x: entity.x + Math.cos(angle) * radius,
            y: entity.y + Math.sin(angle) * radius,
          });
        }
      }

      let chosen: { x: number; y: number } | null = null;
      for (const candidate of candidates) {
        const rect: MarkerRect = {
          left: candidate.x - footprint.width / 2,
          right: candidate.x + footprint.width / 2,
          top: candidate.y - footprint.height / 2,
          bottom: candidate.y + footprint.height / 2,
        };
        const insideBounds =
          rect.left >= this.worldBounds.minX + 4 &&
          rect.right <= this.worldBounds.maxX - 4 &&
          rect.top >= this.worldBounds.minY + 4 &&
          rect.bottom <= this.worldBounds.maxY - 4;
        if (!insideBounds) continue;

        const collides = occupied.some((other) =>
          rect.left < other.right + 10 &&
          rect.right + 10 > other.left &&
          rect.top < other.bottom + 10 &&
          rect.bottom + 10 > other.top,
        );
        if (!collides) {
          chosen = candidate;
          occupied.push(rect);
          break;
        }
      }
      // Preserve visibility as a fallback if a future region becomes exceptionally dense.
      this.displayPositions.set(entity.id, chosen ?? { x: entity.x, y: entity.y });
    }
  }

  private markerTapRadius(entity: Entity): number {
    const footprint = this.markerFootprint(entity);
    return Math.max(22, Math.min(38, Math.max(footprint.width, footprint.height) * 0.42));
  }

  private drawMarkerLeaders(entities: Entity[]) {
    const { ctx, camera } = this;
    ctx.save();
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    for (const entity of entities) {
      if (entity.type === 'nature') continue;
      const display = this.displayPositions.get(entity.id);
      if (!display) continue;
      if (Math.hypot(display.x - entity.x, display.y - entity.y) < 8) continue;
      ctx.strokeStyle = entity.id === this.selectedEntityId ? 'rgba(245,211,137,0.9)' : 'rgba(24,35,22,0.62)';
      ctx.beginPath();
      ctx.moveTo(entity.x - camera.x, entity.y - camera.y);
      ctx.lineTo(display.x - camera.x, display.y - camera.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(224,204,151,0.9)';
      ctx.beginPath();
      ctx.arc(entity.x - camera.x, entity.y - camera.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.setLineDash([3, 4]);
    }
    ctx.restore();
  }

  private drawSelectionHalo() {
    if (!this.selectedEntityId) return;
    const entity = this.entities.find((item) => item.id === this.selectedEntityId);
    const position = this.displayPositions.get(this.selectedEntityId);
    if (!entity || !position) return;
    const footprint = this.markerFootprint(entity);
    const radius = Math.min(34, Math.max(16, Math.max(footprint.width, footprint.height) * 0.38));
    const x = position.x - this.camera.x;
    const y = position.y - this.camera.y;
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(245,211,137,0.95)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([4, 3]);
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, radius, radius * 0.72, 0, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.restore();
  }


  private onPointerDown(event: PointerEvent) {
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    this.canvas.setPointerCapture(event.pointerId);
    this.inertia.x = 0;
    this.inertia.y = 0;
    this.suppressNextClick = false;
    if (this.activePointers.size >= 2) {
      const points = [...this.activePointers.values()];
      this.pinchDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
      this.pinchMidpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      this.gestureMoved = true;
      this.pointerStart = null;
      return;
    }
    this.pointerStart = { x: event.clientX, y: event.clientY };
    this.lastPointerMoveAt = performance.now();
    this.gestureMoved = false;
  }

  private onPointerMove(event: PointerEvent) {
    if (!this.activePointers.has(event.pointerId)) return;
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.activePointers.size >= 2) {
      const points = [...this.activePointers.values()];
      const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
      const midpoint = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
      if (this.pinchDistance > 0 && this.pinchMidpoint) {
        this.camera.x -= (midpoint.x - this.pinchMidpoint.x) / this.zoom;
        this.camera.y -= (midpoint.y - this.pinchMidpoint.y) / this.zoom;
        this.clampCamera();
        this.zoomAt(midpoint.x, midpoint.y, this.zoom * (distance / this.pinchDistance));
      }
      this.pinchDistance = distance;
      this.pinchMidpoint = midpoint;
      this.gestureMoved = true;
      this.inertia.x = 0;
      this.inertia.y = 0;
      return;
    }
    if (!this.pointerStart) return;
    const dx = event.clientX - this.pointerStart.x;
    const dy = event.clientY - this.pointerStart.y;
    const now = performance.now();
    const elapsed = Math.max(8, now - this.lastPointerMoveAt);
    if (Math.abs(dx) + Math.abs(dy) > 6) this.gestureMoved = true;
    this.camera.x -= dx / this.zoom;
    this.camera.y -= dy / this.zoom;
    this.clampCamera();
    const frameFactor = 16.67 / elapsed;
    this.inertia.x = -dx / this.zoom * frameFactor;
    this.inertia.y = -dy / this.zoom * frameFactor;
    this.pointerStart = { x: event.clientX, y: event.clientY };
    this.lastPointerMoveAt = now;
  }

  private onPointerEnd(event: PointerEvent) {
    const wasMultiTouch = this.activePointers.size >= 2;
    this.activePointers.delete(event.pointerId);
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    if (event.type === 'pointercancel') {
      this.inertia.x = 0;
      this.inertia.y = 0;
      this.suppressNextClick = false;
    } else if (this.gestureMoved || wasMultiTouch) {
      this.suppressNextClick = true;
    }
    if (this.activePointers.size === 1) {
      const remaining = [...this.activePointers.values()][0];
      this.pointerStart = { x: remaining.x, y: remaining.y };
      this.lastPointerMoveAt = performance.now();
      this.gestureMoved = true;
      this.pinchDistance = 0;
      this.pinchMidpoint = null;
      this.inertia.x = 0;
      this.inertia.y = 0;
    } else if (this.activePointers.size === 0) {
      this.pointerStart = null;
      this.pinchDistance = 0;
      this.pinchMidpoint = null;
    }
  }

  private onClick(event: MouseEvent) {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const tap = { x: event.clientX, y: event.clientY };
    const now = performance.now();
    if (this.lastTapPosition && now - this.lastTapAt < 320 &&
        Math.hypot(tap.x - this.lastTapPosition.x, tap.y - this.lastTapPosition.y) < 28) {
      this.lastTapAt = 0;
      this.lastTapPosition = null;
      this.zoomAt(event.clientX, event.clientY, this.zoom * 2);
      return;
    }
    this.lastTapAt = now;
    this.lastTapPosition = tap;
    const pointX = event.clientX - rect.left;
    const pointY = event.clientY - rect.top;
    const worldX = this.camera.x + pointX / this.zoom;
    const worldY = this.camera.y + pointY / this.zoom;
    let nearest: Entity | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const entity of this.entities) {
      const position = this.displayPositions.get(entity.id) ?? { x: entity.x, y: entity.y };
      const dx = position.x - worldX;
      const dy = position.y - worldY;
      const distance = dx * dx + dy * dy;
      const radius = this.markerTapRadius(entity) / this.zoom;
      if (distance <= radius * radius && distance < nearestDistance) {
        nearest = entity;
        nearestDistance = distance;
      }
    }
    if (nearest) this.showInspect(nearest);
    else {
      this.inspectEl.style.display = 'none';
      this.selectedEntityId = '';
    }
  }

  private entityName(id: string): string {
    const entity = this.entities.find((item) => item.id === id);
    if (!entity) return id;
    const translated = ja.entities[id]?.name;
    return translated ? translated + '（' + entity.name + '）' : entity.name;
  }

  private addInspectField(label: string, value: unknown, translated?: string) {
    const original = displayValue(value);
    if (!original && !translated) return;
    const row = document.createElement('div');
    row.className = 'inspect-row';
    const labelEl = document.createElement('strong');
    labelEl.className = 'inspect-label';
    labelEl.textContent = label;
    row.append(labelEl);
    if (translated) {
      const translatedEl = document.createElement('div');
      translatedEl.className = 'inspect-ja';
      translatedEl.textContent = translated;
      row.append(translatedEl);
      if (original && original !== translated) {
        const originalEl = document.createElement('div');
        originalEl.className = 'inspect-original';
        originalEl.textContent = '原文：' + original;
        row.append(originalEl);
      }
    } else {
      const valueEl = document.createElement('div');
      valueEl.className = 'inspect-value';
      valueEl.textContent = original;
      row.append(valueEl);
    }
    this.inspectEl.append(row);
  }

  private formatDate(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toLocaleString('ja-JP');
  }

  private summarizeIds(value: unknown): string | undefined {
    if (!Array.isArray(value)) return undefined;
    return value.map((id) => typeof id === 'string' ? this.entityName(id) : displayValue(id)).join('、');
  }

  private summarizeRelations(value: unknown): string | undefined {
    if (!Array.isArray(value)) return undefined;
    return value.filter(isRecord).map((relation) => {
      const type = typeof relation.type === 'string' ? ja.common.relations[relation.type] ?? relation.type : '関連';
      const target = typeof relation.targetEntityId === 'string' ? this.entityName(relation.targetEntityId) : '対象不明';
      return type + '：' + target;
    }).join('、');
  }

  private showInspect(entity: Entity) {
    this.selectedEntityId = entity.id;
    this.inspectEl.replaceChildren();
    this.inspectEl.style.display = 'block';

    const header = document.createElement('div');
    header.className = 'inspect-header';
    const heading = document.createElement('div');
    heading.className = 'inspect-heading';
    const title = document.createElement('div');
    title.className = 'inspect-title';
    title.textContent = ja.entities[entity.id]?.name ?? entity.name;
    heading.append(title);
    if (ja.entities[entity.id] && ja.entities[entity.id].name !== entity.name) {
      const originalName = document.createElement('div');
      originalName.className = 'inspect-original';
      originalName.textContent = '原名：' + entity.name;
      heading.append(originalName);
    }
    const closeButton = document.createElement('button');
    closeButton.className = 'inspect-close';
    closeButton.type = 'button';
    closeButton.textContent = '閉じる';
    closeButton.setAttribute('aria-label', '検査パネルを閉じる');
    closeButton.addEventListener('click', () => {
      this.inspectEl.style.display = 'none';
      this.selectedEntityId = '';
    });
    header.append(heading, closeButton);
    this.inspectEl.append(header);

    const local = ja.entities[entity.id];
    const common = ja.common;
    this.addInspectField('種類', entity.type, common.types[entity.type] ?? entity.type);
    this.addInspectField('説明', entity.description, local?.description);
    this.addInspectField('作成AI', entity.creatorAI);
    this.addInspectField('作成理由', entity.creationMemo, local?.creationMemo);
    this.addInspectField('作成日時', entity.createdAt, this.formatDate(entity.createdAt));
    this.addInspectField('バージョン', entity.version);
    this.addInspectField('状態', entity.status, typeof entity.status === 'string' ? common.status[entity.status] : undefined);
    this.addInspectField('識別ID', entity.id);
    this.addInspectField('座標', entity.x + ', ' + entity.y);

    const fields = local?.fields ?? {};
    const simpleFields = ['occupation','species','ageCategory','personality','appearance','architecture','openingHours','text','tier','time','cause','consequences','historicalSignificance'];
    for (const field of simpleFields) {
      let sourceValue = entity[field];
      if (field === 'appearance' && isRecord(entity.appearance)) sourceValue = entity.appearance.description;
      const translated = fields[field];
      const label = common.fields[field] ?? field;
      const value = field === 'time' ? this.formatDate(sourceValue) ?? sourceValue : sourceValue;
      this.addInspectField(label, value, translated);
    }
    this.addInspectField(common.fields.participants, entity.participants, this.summarizeIds(entity.participants));
    this.addInspectField(common.fields.relatedEntities, entity.relatedEntities, this.summarizeIds(entity.relatedEntities));
    if (Array.isArray(entity.tags)) {
      const tags = entity.tags.map((tag) => typeof tag === 'string' ? common.tags[tag] ?? tag : displayValue(tag)).join('、');
      this.addInspectField(common.fields.tags, entity.tags, tags);
    }
    this.addInspectField(common.fields.relations, this.summarizeRelations(entity.relations));

    const historyButton = document.createElement('button');
    historyButton.className = 'inspect-history-button';
    historyButton.type = 'button';
    historyButton.textContent = 'この対象に関連する更新履歴を見る';
    historyButton.addEventListener('click', () => this.onOpenHistory?.(entity.id));
    this.inspectEl.append(historyButton);
  }

  private update(deltaMs = 16.67) {
    this.elapsedMs += deltaMs;
    const inertiaScale = deltaMs / 16.67;
    if (Math.abs(this.inertia.x) > 0.01 || Math.abs(this.inertia.y) > 0.01) {
      this.camera.x += this.inertia.x * inertiaScale;
      this.camera.y += this.inertia.y * inertiaScale;
      const before = { x: this.camera.x, y: this.camera.y };
      this.clampCamera();
      if (Math.abs(this.camera.x - before.x) > 0.01) this.inertia.x = 0;
      if (Math.abs(this.camera.y - before.y) > 0.01) this.inertia.y = 0;
      const friction = Math.pow(0.90, inertiaScale);
      this.inertia.x *= friction;
      this.inertia.y *= friction;
    } else {
      this.inertia.x = 0;
      this.inertia.y = 0;
    }

    const speed = 3 / this.zoom;
    if (this.keys.w || this.keys.arrowup) this.player.y -= speed;
    if (this.keys.s || this.keys.arrowdown) this.player.y += speed;
    if (this.keys.a || this.keys.arrowleft) this.player.x -= speed;
    if (this.keys.d || this.keys.arrowright) this.player.x += speed;

    this.player.x = Math.max(this.worldBounds.minX, Math.min(this.worldBounds.maxX, this.player.x));
    this.player.y = Math.max(this.worldBounds.minY, Math.min(this.worldBounds.maxY, this.player.y));
    if (this.keys.w || this.keys.arrowup || this.keys.s || this.keys.arrowdown || this.keys.a || this.keys.arrowleft || this.keys.arrowright || this.keys.d) {
      this.inertia.x = 0;
      this.inertia.y = 0;
    }
    const center = this.viewportCenter();
    this.camera.x = this.player.x - center.x / this.zoom;
    this.camera.y = this.player.y - center.y / this.zoom;
    this.clampCamera();
  }

  private drawTerrain() {
    const { ctx, canvas, camera } = this;
    // The canvas is cleared in screen space. Paint the entire viewport before
    // drawing world-space terrain so camera movement can never expose transparency.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ground = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    ground.addColorStop(0, '#526f43');
    ground.addColorStop(0.52, '#607d4c');
    ground.addColorStop(1, '#496b3b');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Soft, irregular ground detail replaces the conspicuous repeating tile grid.
    // World-anchored cells keep the scenery stable while the camera moves.
    const cellW = 86, cellH = 74;
    const startX = Math.floor((camera.x - 30) / cellW) * cellW;
    const startY = Math.floor((camera.y - 30) / cellH) * cellH;
    for (let wy = startY; wy < camera.y + canvas.height + cellH; wy += cellH) {
      for (let wx = startX; wx < camera.x + canvas.width + cellW; wx += cellW) {
        const seed = Math.abs(Math.imul(Math.floor(wx / cellW) + 37, 73856093) ^ Math.imul(Math.floor(wy / cellH) + 19, 19349663));
        if (seed % 5 === 0) continue;
        const px = wx - camera.x + (seed % 49) - 24;
        const py = wy - camera.y + ((seed >>> 5) % 37) - 18;
        if (seed % 4 === 0) {
          // Tiny flat stone, deliberately sparse and low contrast.
          ctx.fillStyle = 'rgba(70,82,58,0.34)';
          ctx.fillRect(px, py, 5 + seed % 4, 3);
          ctx.fillStyle = 'rgba(181,177,137,0.30)';
          ctx.fillRect(px + 1, py, 3, 1);
        } else {
          // Three short pixel-like blades, not a repeated square stamp.
          ctx.strokeStyle = seed % 2 ? 'rgba(177,198,119,0.46)' : 'rgba(39,82,43,0.42)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(px, py + 4);
          ctx.lineTo(px - 2, py);
          ctx.moveTo(px + 2, py + 4);
          ctx.lineTo(px + 3, py - 2);
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + 7, py + 1);
          ctx.stroke();
        }
      }
    }

    // Main dirt road and the worn footpath connecting the grove to the inn.
    const path = (points: Array<[number, number]>, width: number) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0] - camera.x, points[0][1] - camera.y);
      for (let i = 1; i < points.length; i += 3) {
        const c1 = points[i];
        const c2 = points[i + 1] ?? points[i];
        const end = points[i + 2] ?? points[i + 1] ?? points[i];
        ctx.bezierCurveTo(
          c1[0] - camera.x, c1[1] - camera.y,
          c2[0] - camera.x, c2[1] - camera.y,
          end[0] - camera.x, end[1] - camera.y,
        );
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#5b4630';
      ctx.lineWidth = width + 8;
      ctx.stroke();
      ctx.strokeStyle = '#b79a69';
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(238,215,165,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    path([[160, 450], [195, 420], [240, 395], [285, 370], [330, 345], [385, 330], [435, 320]], 34);
    path([[435, 320], [410, 285], [380, 245], [350, 220], [325, 190]], 15);
    path([[325, 190], [315, 175], [300, 155], [282, 138]], 10);

    // Small clearings around the settlement keep the ground from reading as a flat grid.
    ctx.fillStyle = 'rgba(185,194,117,0.16)';
    ctx.beginPath();
    ctx.ellipse(330 - camera.x, 190 - camera.y, 74, 46, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(445 - camera.x, 330 - camera.y, 92, 60, 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawTree(x: number, y: number, scale = 1, old = false) {
    const { ctx, camera } = this;
    const sx = x - camera.x;
    const sy = y - camera.y;
    const sprite = this.pixelSprites.treeOak;
    if (sprite?.complete && sprite.naturalWidth > 0) {
      const width = 58 * scale;
      const height = 58 * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sprite, sx - width / 2, sy - height + 4 * scale, width, height);
      return;
    }
    ctx.fillStyle = 'rgba(20,35,18,0.28)';
    ctx.beginPath();
    ctx.ellipse(sx + 4 * scale, sy + 8 * scale, 17 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = old ? '#66513a' : '#76583b';
    ctx.fillRect(sx - 4 * scale, sy - 3 * scale, 8 * scale, 17 * scale);
    const colors = old ? ['#315c32', '#3f7139', '#547c42'] : ['#2f6538', '#3d7840', '#56884a'];
    ctx.fillStyle = colors[0];
    ctx.beginPath();
    ctx.arc(sx, sy - 8 * scale, (old ? 29 : 19) * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.arc(sx - 10 * scale, sy - 12 * scale, (old ? 18 : 13) * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[2];
    ctx.beginPath();
    ctx.arc(sx + 10 * scale, sy - 15 * scale, (old ? 17 : 12) * scale, 0, Math.PI * 2);
    ctx.fill();
    if (old) {
      ctx.strokeStyle = 'rgba(210,190,135,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4 * scale);
      ctx.lineTo(sx + 3 * scale, sy + 8 * scale);
      ctx.stroke();
    }
  }

  private drawGrove() {
    const trees: Array<[number, number, number]> = [
      [282, 164, 0.92], [316, 151, 1.05], [350, 174, 0.88],
      [294, 202, 0.82], [337, 213, 0.92], [365, 198, 0.72],
      [260, 190, 0.7],
    ];
    for (const [x, y, scale] of trees) this.drawTree(x, y, scale);
    const bush = this.pixelSprites.bush;
    if (bush?.complete && bush.naturalWidth > 0) {
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.drawImage(bush, 244 - this.camera.x, 184 - this.camera.y, 48, 43);
    }
    const flowers = this.pixelSprites.flowerBush;
    if (flowers?.complete && flowers.naturalWidth > 0) {
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.drawImage(flowers, 350 - this.camera.x, 187 - this.camera.y, 44, 39);
    }
  }

  private drawBuilding(entity: Entity) {
    const { ctx, camera } = this;
    const x = entity.x - camera.x;
    const y = entity.y - camera.y;
    const isInn = entity.id === 'building_001';
    const w = isInn ? 58 : 48;
    const h = isInn ? 42 : 30;

    if (isInn) {
      const sprite = this.pixelSprites.inn;
      if (sprite?.complete && sprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sprite, x - 82, y - 132, 164, 144);
        ctx.imageSmoothingEnabled = true;
        return;
      }
    }
    if (entity.id === 'building_002') {
      const sprite = this.pixelSprites.stall;
      if (sprite?.complete && sprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(sprite, x - 42, y - 62, 84, 64);
        return;
      }
    }
    if (entity.id === 'building_003') {
      const sprite = this.pixelSprites.stable;
      if (sprite?.complete && sprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(sprite, x - 46, y - 74, 92, 74);
        return;
      }
    }

    if (isInn) {
      // Stone foundation and timber walls.
      ctx.fillStyle = '#8b8067';
      ctx.fillRect(x - w / 2, y - h / 2 + 8, w, h - 5);
      ctx.fillStyle = '#9a6944';
      ctx.fillRect(x - w / 2 + 4, y - h / 2 + 10, w - 8, h - 10);
      ctx.fillStyle = '#51352b';
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 7, y - h / 2 + 10);
      ctx.lineTo(x, y - h / 2 - 18);
      ctx.lineTo(x + w / 2 + 7, y - h / 2 + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c18b55';
      ctx.fillRect(x - 5, y + 1, 10, 18);
      ctx.fillStyle = '#d7b36b';
      ctx.fillRect(x + 17, y - 8, 9, 8);
      ctx.fillStyle = '#c6c0a4';
      ctx.fillRect(x - w / 2 + 7, y - 5, 8, 9);
      // Copper kettle sign above the entrance.
      ctx.strokeStyle = '#c58b43';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y - h / 2 - 17);
      ctx.lineTo(x, y - h / 2 - 9);
      ctx.stroke();
      ctx.fillStyle = '#c58b43';
      ctx.beginPath();
      ctx.arc(x, y - h / 2 - 5, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (entity.id === 'building_003') {
      // Open-fronted lean-to stable attached to the inn: plank roof, two bays and hitching rail.
      ctx.fillStyle = '#6b5037'; ctx.fillRect(x - 27, y - 3, 54, 22);
      ctx.fillStyle = '#a17a4e'; ctx.fillRect(x - 29, y - 17, 58, 8);
      ctx.fillStyle = '#60442f';
      ctx.beginPath(); ctx.moveTo(x - 32, y - 9); ctx.lineTo(x + 32, y - 9); ctx.lineTo(x + 25, y - 19); ctx.lineTo(x - 25, y - 19); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d2b17a'; ctx.fillRect(x - 25, y - 8, 50, 2);
      ctx.fillStyle = '#47382b'; ctx.fillRect(x - 24, y - 8, 4, 26); ctx.fillRect(x + 20, y - 8, 4, 26);
      ctx.fillStyle = '#c2a16e'; ctx.fillRect(x - 16, y + 4, 12, 12); ctx.fillRect(x + 5, y + 4, 12, 12);
      ctx.fillStyle = '#b5a17b'; ctx.fillRect(x - 18, y + 16, 36, 3);
      ctx.strokeStyle = '#9c7a50'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 31, y + 7); ctx.lineTo(x + 31, y + 7); ctx.stroke();
      ctx.fillStyle = '#d8c18f'; ctx.fillRect(x - 26, y - 14, 8, 2); ctx.fillRect(x + 18, y - 14, 8, 2);
    } else {
      // Merchant's stall: counter, canvas canopy and support posts.
      ctx.fillStyle = '#795236';
      ctx.fillRect(x - w / 2, y - 2, w, h / 2);
      ctx.fillStyle = '#d2b27a';
      ctx.fillRect(x - w / 2 - 3, y - h / 2, w + 6, 9);
      ctx.fillStyle = '#a64f3e';
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 5, y - h / 2 + 8);
      ctx.lineTo(x + w / 2 + 5, y - h / 2 + 8);
      ctx.lineTo(x + w / 2, y + 2);
      ctx.lineTo(x - w / 2, y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8c18f';
      ctx.fillRect(x - w / 2 + 3, y + 3, w - 6, 5);
      ctx.fillStyle = '#4d3929';
      ctx.fillRect(x - w / 2 + 5, y - h / 2 + 5, 3, h / 2 + 5);
      ctx.fillRect(x + w / 2 - 8, y - h / 2 + 5, 3, h / 2 + 5);
      ctx.fillStyle = '#b98b52';
      ctx.fillRect(x - 9, y + 6, 8, 8);
      ctx.fillRect(x + 3, y + 5, 9, 9);
    }
  }

  private drawNpc(entity: Entity) {
    const { ctx, camera } = this;
    const x = entity.x - camera.x;
    const y = entity.y - camera.y;
    const palette: Record<string, { coat: string; hair: string; skin: string }> = {
      npc_001: { coat: '#6b4938', hair: '#9a8060', skin: '#d6ad88' },
      npc_002: { coat: '#b66b37', hair: '#6a4931', skin: '#e0b58e' },
      npc_003: { coat: '#58744c', hair: '#6b5038', skin: '#d9b894' },
      npc_004: { coat: '#59616a', hair: '#8a7965', skin: '#d9b894' },
    };
    const colors = palette[entity.id] ?? { coat: '#65718b', hair: '#59483a', skin: '#d6ad88' };
    const sprite = this.pixelSprites[entity.id];

    if (sprite?.complete && sprite.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprite, x - 20, y - 44, 40, 50);
      ctx.imageSmoothingEnabled = true;
      return;
    }
    // Procedural fallback while the dedicated character sprite loads.
    ctx.fillStyle = '#49372c';
    ctx.fillRect(x - 6, y + 5, 4, 7);
    ctx.fillRect(x + 2, y + 5, 4, 7);
    ctx.fillStyle = colors.coat;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 2);
    ctx.lineTo(x + 8, y - 2);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x - 10, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors.skin;
    ctx.beginPath();
    ctx.arc(x, y - 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.hair;
    ctx.beginPath();
    ctx.arc(x, y - 11, 6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 6, y - 11, 3, 8);
    if (entity.id === 'npc_001') {
      // Marta's apron.
      ctx.fillStyle = '#d4c4a1';
      ctx.fillRect(x - 4, y, 8, 7);
    } else if (entity.id === 'npc_002') {
      // Torin's shoulder satchel.
      ctx.fillStyle = '#d2a65d';
      ctx.fillRect(x + 6, y - 1, 4, 7);
    } else if (entity.id === 'npc_003') {
      // Eira's herb bundle.
      ctx.fillStyle = '#a7b86a';
      ctx.beginPath();
      ctx.arc(x - 9, y + 1, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawEntityShadow(entity: Entity, x: number, y: number) {
    const { ctx } = this;
    // Unified ground-contact convention. Flat terrain features and event markers cast none.
    if (entity.type === 'nature' || entity.type === 'event' || entity.type === 'landmark') return;
    let rx = 12, ry = 3, offsetY = 5, alpha = 0.20;
    if (entity.type === 'building') { rx = entity.id === 'building_001' ? 42 : 27; ry = 8; offsetY = entity.id === 'building_001' ? 11 : 1; alpha = 0.17; }
    else if (entity.type === 'npc') { rx = 9; ry = 3; offsetY = 5; alpha = 0.24; }
    else if (entity.type === 'sign') { rx = 12; ry = 4; offsetY = 0; alpha = 0.19; }
    else if (entity.type === 'object') {
      const sizes: Record<string, [number, number]> = {
        object_001: [13, 4], object_002: [13, 4], object_003: [9, 3],
        object_004: [15, 4], object_005: [24, 7], object_006: [15, 4],
        object_007: [27, 6], object_008: [18, 5], object_009: [20, 5],
        object_010: [10, 3], object_011: [13, 4], object_012: [14, 4],
      };
      [rx, ry] = sizes[entity.id] ?? [12, 4];
      offsetY = entity.id === 'object_005' ? 1 : 0;
    }
    ctx.fillStyle = `rgba(22, 27, 18, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y + offsetY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawEntity(entity: Entity) {
    const { ctx, camera } = this;
    const sx = entity.x - camera.x;
    const sy = entity.y - camera.y;
    this.drawEntityShadow(entity, sx, sy);

    if (entity.type === 'building') {
      this.drawBuilding(entity);
    } else if (entity.type === 'npc') {
      this.drawNpc(entity);
    } else if (entity.type === 'nature' && entity.id === 'nature_001') {
      this.drawGrove();
    } else if (entity.type === 'nature' && entity.id === 'nature_002') {
      // Springhead: mossy stones, a clear pool and a narrow brook. This is
      // intentionally separate from the communal well; no connection is implied.
      ctx.fillStyle = 'rgba(28,45,27,0.22)';
      ctx.beginPath(); ctx.ellipse(sx, sy + 18, 58, 24, -0.22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8eaa79'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx + 7, sy + 5); ctx.bezierCurveTo(sx + 20, sy + 20, sx + 28, sy + 30, sx + 40, sy + 55); ctx.stroke();
      ctx.strokeStyle = '#8bc2bd'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sx + 7, sy + 5); ctx.bezierCurveTo(sx + 20, sy + 20, sx + 28, sy + 30, sx + 40, sy + 55); ctx.stroke();
      ctx.fillStyle = '#477d78'; ctx.beginPath(); ctx.ellipse(sx, sy, 19, 12, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a9d6c5'; ctx.beginPath(); ctx.ellipse(sx - 4, sy - 3, 8, 3, -0.3, 0, Math.PI * 2); ctx.fill();
      const rockSprite = this.pixelSprites.rocks;
      if (rockSprite?.complete && rockSprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(rockSprite, sx - 38, sy - 28, 76, 52);
      } else {
        for (const [dx, dy, r] of [[-22,2,8],[18,-8,10],[-14,19,6],[25,15,7]] as number[][]) {
          ctx.fillStyle = '#7d8b68'; ctx.beginPath(); ctx.arc(sx + dx, sy + dy, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#b0b58b'; ctx.beginPath(); ctx.arc(sx + dx - 2, sy + dy - 3, r * 0.42, 0, Math.PI * 2); ctx.fill();
        }
      }
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = '#78985b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx - 28 + i * 5, sy + 17); ctx.lineTo(sx - 34 + i * 5, sy + 4 - (i % 2) * 5); ctx.stroke();
      }
    } else if (entity.type === 'nature' && entity.id === 'nature_003') {
      // Reed Hollow: damp ground, shallow standing water and distinct reed clumps.
      ctx.fillStyle = 'rgba(36,58,38,0.28)'; ctx.beginPath(); ctx.ellipse(sx, sy + 9, 66, 38, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#587a58'; ctx.beginPath(); ctx.ellipse(sx - 4, sy + 4, 48, 24, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#719a8c'; ctx.beginPath(); ctx.ellipse(sx + 8, sy + 8, 27, 10, -0.18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,216,184,0.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy + 7); ctx.quadraticCurveTo(sx + 8, sy + 3, sx + 18, sy + 8); ctx.stroke();
      const reedSprite = this.pixelSprites.reeds;
      if (reedSprite?.complete && reedSprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(reedSprite, sx - 35, sy - 62, 70, 70);
      } else {
        for (const [dx, dy] of [[-42,-8],[-26,17],[-9,-17],[27,-12],[43,10],[15,24],[-48,13]] as number[][]) {
          ctx.strokeStyle = '#526f3e'; ctx.lineWidth = 3; ctx.beginPath();
          ctx.moveTo(sx + dx, sy + dy + 12); ctx.quadraticCurveTo(sx + dx - 5, sy + dy - 2, sx + dx + 1, sy + dy - 17); ctx.stroke();
          ctx.fillStyle = '#8c7542'; ctx.beginPath(); ctx.ellipse(sx + dx + 1, sy + dy - 18, 2.5, 7, 0.08, 0, Math.PI * 2); ctx.fill();
        }
      }
      const wetlandFlowers = this.pixelSprites.flowerBush;
      if (wetlandFlowers?.complete && wetlandFlowers.naturalWidth > 0) {
        ctx.drawImage(wetlandFlowers, sx + 30, sy - 4, 34, 31);
      }
    } else if (entity.type === 'landmark' && entity.id === 'landmark_002') {
      this.drawTree(entity.x, entity.y, 1.35, true);
    } else if (entity.type === 'landmark') {
      // The approach road is drawn as terrain; mark its roadside lantern.
      ctx.fillStyle = '#6a4d31';
      ctx.fillRect(sx - 3, sy - 12, 6, 25);
      ctx.fillStyle = '#f1d28a';
      ctx.fillRect(sx - 5, sy - 15, 10, 8);
    } else if (entity.type === 'sign') {
      const signSprite = this.pixelSprites[entity.id];
      if (signSprite?.complete && signSprite.naturalWidth > 0) {
        const size = entity.id === 'sign_002' ? 52 : 40;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(signSprite, sx - size / 2, sy - size + 5, size, size);
        ctx.imageSmoothingEnabled = true;
        return;
      }
      ctx.fillStyle = '#65452f'; ctx.fillRect(sx - 3, sy - 3, 6, 23);
      ctx.fillStyle = '#9b754b'; ctx.fillRect(sx - 19, sy - 20, 38, 17);
      ctx.fillStyle = '#d4b77d'; ctx.fillRect(sx - 16, sy - 18, 32, 12);
      ctx.strokeStyle = '#5c402d'; ctx.lineWidth = 2; ctx.strokeRect(sx - 19, sy - 20, 38, 17);
      if (entity.id === 'sign_002') {
        ctx.fillStyle = '#8d6843';
        ctx.beginPath(); ctx.moveTo(sx - 18, sy - 13); ctx.lineTo(sx - 31, sy - 13); ctx.lineTo(sx - 25, sy - 18); ctx.lineTo(sx - 25, sy - 8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(sx + 18, sy - 13); ctx.lineTo(sx + 31, sy - 13); ctx.lineTo(sx + 25, sy - 18); ctx.lineTo(sx + 25, sy - 8); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#715238'; ctx.fillRect(sx - 11, sy - 15, 22, 2);
    } else if (entity.type === 'object') {
      const dedicatedSprite = this.pixelSprites[entity.id];
      if (entity.id !== 'object_006' && dedicatedSprite?.complete && dedicatedSprite.naturalWidth > 0) {
        const dimensions: Record<string, [number, number]> = {
          object_006: [48, 46], object_007: [58, 40], object_008: [44, 38],
          object_009: [58, 44], object_012: [42, 40],
        };
        const [width, height] = dimensions[entity.id] ?? [36, 36];
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(dedicatedSprite, sx - width / 2, sy - height + 5, width, height);
        ctx.imageSmoothingEnabled = true;
        return;
      }
      const propsAtlas = this.pixelSprites.propsAtlas;
      const propCells: Record<string, [number, number, number]> = {
        object_005: [0, 0, 76], // The Vale Well
        object_001: [1, 0, 42], // Wooden Barrel
        object_002: [2, 0, 48], // Stone Bench
        object_003: [3, 0, 44], // Iron Lantern
        object_004: [0, 1, 46], // Inn Woodpile
        object_011: [1, 1, 42], // Southern Road Notice Board
        object_010: [2, 1, 36], // Nera's Folded Route Folio
      };
      const propCell = propCells[entity.id];
      if (propCell && propsAtlas?.complete && propsAtlas.naturalWidth > 0) {
        const [column, row, size] = propCell;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(propsAtlas, column * 64, row * 64, 64, 64, sx - size / 2, sy - size + 3, size, size);
        return;
      }
      ctx.fillStyle = entity.id === 'object_001' ? '#95613b' : '#8b8b80';
      if (entity.id === 'object_001') {
        // Round oak barrel with visible hoops and a recessed lid.
        ctx.fillStyle = 'rgba(26,28,18,0.28)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 10, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#68452e';
        ctx.beginPath();
        ctx.moveTo(sx - 9, sy - 9);
        ctx.quadraticCurveTo(sx - 13, sy, sx - 9, sy + 9);
        ctx.lineTo(sx + 9, sy + 9);
        ctx.quadraticCurveTo(sx + 13, sy, sx + 9, sy - 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#a97848';
        ctx.fillRect(sx - 9, sy - 8, 18, 16);
        ctx.fillStyle = '#c3925c';
        ctx.fillRect(sx - 8, sy - 8, 2, 16);
        ctx.fillRect(sx + 6, sy - 8, 2, 16);
        ctx.strokeStyle = '#d2b17b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 11, sy - 5);
        ctx.lineTo(sx + 11, sy - 5);
        ctx.moveTo(sx - 11, sy + 5);
        ctx.lineTo(sx + 11, sy + 5);
        ctx.stroke();
        ctx.fillStyle = '#5a3b29';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 9, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (entity.id === 'object_002') {
        // Stone bench in the grove.
        ctx.fillRect(sx - 12, sy - 4, 24, 8);
        ctx.fillRect(sx - 9, sy + 4, 3, 8);
        ctx.fillRect(sx + 6, sy + 4, 3, 8);
      } else if (entity.id === 'object_003') {
        // Unlit iron roadside lantern: a readable silhouette with glass panes.
        ctx.fillStyle = 'rgba(24,28,20,0.28)';
        ctx.beginPath(); ctx.ellipse(sx, sy + 13, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5b5142'; ctx.fillRect(sx - 2, sy + 5, 4, 10);
        ctx.fillStyle = '#494d48'; ctx.fillRect(sx - 8, sy - 13, 16, 17);
        ctx.fillStyle = '#9a9278'; ctx.fillRect(sx - 6, sy - 11, 12, 13);
        ctx.fillStyle = '#64736b'; ctx.fillRect(sx - 4, sy - 9, 8, 9);
        ctx.strokeStyle = '#343b35'; ctx.lineWidth = 2; ctx.strokeRect(sx - 8, sy - 13, 16, 17);
        ctx.strokeStyle = '#b8a77f'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx - 5, sy - 14); ctx.lineTo(sx, sy - 20); ctx.lineTo(sx + 5, sy - 14); ctx.stroke();
        ctx.fillStyle = '#77715e'; ctx.fillRect(sx - 5, sy - 17, 10, 3);
      } else if (entity.id === 'object_005') {
        // A compact stone well with a visible dark water opening, wooden frame and bucket.
        ctx.fillStyle = 'rgba(24,28,20,0.28)';
        ctx.beginPath();
        ctx.ellipse(sx + 1, sy + 8, 23, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#77796d';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 20, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#aaa995';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 1, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#344c4b';
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, 11, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7ca09a';
        ctx.beginPath();
        ctx.ellipse(sx - 3, sy - 4, 4, 1.5, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Uneven fitted stones around the rim.
        const stones = [[-13,-2],[-7,-9],[3,-10],[12,-5],[14,4],[5,9],[-7,8],[-15,4]];
        for (const [dx, dy] of stones) {
          ctx.fillStyle = '#62685f';
          ctx.fillRect(sx + dx - 3, sy + dy - 2, 7, 5);
          ctx.fillStyle = '#b9b7a3';
          ctx.fillRect(sx + dx - 2, sy + dy - 2, 4, 1);
        }

        // Simple timber uprights and crossbar.
        ctx.fillStyle = '#60452f';
        ctx.fillRect(sx - 19, sy - 25, 4, 28);
        ctx.fillRect(sx + 15, sy - 25, 4, 28);
        ctx.fillRect(sx - 21, sy - 27, 42, 4);
        ctx.fillStyle = '#9a754b';
        ctx.fillRect(sx - 18, sy - 26, 36, 1);

        // Rope and a small hanging bucket.
        ctx.strokeStyle = '#c6ad7d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 23);
        ctx.lineTo(sx + 2, sy - 5);
        ctx.stroke();
        ctx.fillStyle = '#8b6745';
        ctx.fillRect(sx - 1, sy - 7, 7, 7);
        ctx.fillStyle = '#c49b68';
        ctx.fillRect(sx - 1, sy - 7, 7, 1);
      } else if (entity.id === 'object_006') {
        // A small gathered bundle of leaves tied at the stems.
        ctx.fillStyle = 'rgba(26,28,18,0.26)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 8, 17, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        const leaves: Array<[number, number, number]> = [
          [-10, -5, -0.55], [-3, -10, -0.2], [5, -8, 0.45],
          [11, -3, 0.72], [-7, 1, 0.35], [3, 0, -0.4],
        ];
        ctx.strokeStyle = '#52663b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 5);
        ctx.lineTo(sx - 5, sy - 7);
        ctx.moveTo(sx + 1, sy + 5);
        ctx.lineTo(sx + 8, sy - 6);
        ctx.stroke();
        for (const [dx, dy, angle] of leaves) {
          ctx.fillStyle = '#78964e';
          ctx.beginPath();
          ctx.ellipse(sx + dx, sy + dy, 6, 3, angle, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#a5b96b';
          ctx.beginPath();
          ctx.ellipse(sx + dx - 1, sy + dy - 1, 3, 1.2, angle, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#c9a46d';
        ctx.fillRect(sx - 4, sy + 1, 9, 3);
      } else if (entity.id === 'object_007') {
        // Long water trough on stone feet, with a visible water surface and rope loop.
        ctx.fillStyle = 'rgba(25,32,22,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy + 10, 28, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#59422e'; ctx.fillRect(sx - 25, sy - 5, 50, 16);
        ctx.fillStyle = '#a8794d'; ctx.fillRect(sx - 23, sy - 7, 46, 11);
        ctx.fillStyle = '#6e9b98'; ctx.fillRect(sx - 19, sy - 5, 38, 6);
        ctx.strokeStyle = '#d0ad78'; ctx.lineWidth = 2; ctx.strokeRect(sx - 23, sy - 7, 46, 11);
        ctx.fillStyle = '#77796d'; ctx.fillRect(sx - 19, sy + 10, 6, 7); ctx.fillRect(sx + 13, sy + 10, 6, 7);
        ctx.strokeStyle = '#c9b27f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx + 24, sy - 7, 5, 0, Math.PI); ctx.stroke();
      } else if (entity.id === 'object_008') {
        // Small, quiet offerings gathered at the Old Oak roots.
        ctx.fillStyle = 'rgba(25,32,22,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy + 9, 23, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8e927f'; ctx.fillRect(sx - 12, sy + 1, 13, 6); ctx.fillStyle = '#b4b5a0'; ctx.fillRect(sx - 10, sy - 3, 9, 5);
        ctx.fillStyle = '#777e70'; ctx.fillRect(sx - 8, sy - 7, 7, 4);
        ctx.strokeStyle = '#a84f48'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx + 4, sy - 8); ctx.quadraticCurveTo(sx + 13, sy - 2, sx + 8, sy + 6); ctx.stroke();
        ctx.fillStyle = '#9b7550'; ctx.beginPath(); ctx.ellipse(sx + 15, sy + 5, 5, 3, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78904e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 2, sy + 5); ctx.lineTo(sx + 7, sy - 5); ctx.stroke();
      } else if (entity.id === 'object_009') {
        // Two herb-drying cords between branches with several hanging bundles.
        ctx.strokeStyle = '#73573a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx - 24, sy - 13); ctx.quadraticCurveTo(sx, sy - 8, sx + 24, sy - 14); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx - 21, sy + 2); ctx.quadraticCurveTo(sx, sy + 7, sx + 22, sy + 1); ctx.stroke();
        for (const [dx, dy] of [[-13,-9],[1,-8],[14,-11],[-8,6],[8,5]] as number[][]) {
          ctx.strokeStyle = '#a5a06b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx + dx, sy + dy); ctx.lineTo(sx + dx, sy + dy + 5); ctx.stroke();
          ctx.fillStyle = '#718c4d'; ctx.beginPath(); ctx.ellipse(sx + dx - 2, sy + dy + 8, 4, 6, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#a6b66c'; ctx.beginPath(); ctx.ellipse(sx + dx + 2, sy + dy + 8, 3, 5, 0.35, 0, Math.PI * 2); ctx.fill();
        }
      } else if (entity.id === 'object_011' || entity.id === 'object_012') {
        // Road notice board / travel slate: legible as a posted information surface.
        const isSlate = entity.id === 'object_012';
        ctx.fillStyle = 'rgba(25,32,22,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy + 12, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isSlate ? '#444d4c' : '#61452f';
        ctx.fillRect(sx - 15, sy - 12, 30, 23);
        ctx.fillStyle = isSlate ? '#aeb5a8' : '#b98d5d';
        ctx.fillRect(sx - 12, sy - 9, 24, 17);
        ctx.strokeStyle = isSlate ? '#d3d6c8' : '#e0bd82'; ctx.lineWidth = 1; ctx.strokeRect(sx - 12, sy - 9, 24, 17);
        ctx.strokeStyle = isSlate ? '#657a70' : '#765c42'; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx - 8, sy - 5 + i * 5); ctx.lineTo(sx + 8 - (i % 2) * 3, sy - 5 + i * 5); ctx.stroke(); }
        if (!isSlate) { ctx.fillStyle = '#795637'; ctx.fillRect(sx - 12, sy + 11, 3, 9); ctx.fillRect(sx + 9, sy + 11, 3, 9); }
      } else if (entity.id === 'object_010') {
        // Nera's folded route folio: leather cover, pale map sheet, and a dotted unverified fork.
        ctx.fillStyle = 'rgba(26,28,18,0.25)';
        ctx.beginPath();
        ctx.ellipse(sx + 1, sy + 8, 17, 7, -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.12);
        ctx.fillStyle = '#59402f';
        ctx.fillRect(-14, -10, 28, 20);
        ctx.fillStyle = '#b99b6c';
        ctx.fillRect(-11, -8, 22, 16);
        ctx.strokeStyle = '#806b4e';
        ctx.lineWidth = 1;
        ctx.strokeRect(-11, -8, 22, 16);
        ctx.strokeStyle = '#71806a';
        ctx.beginPath();
        ctx.moveTo(-8, 4);
        ctx.lineTo(-3, 0);
        ctx.lineTo(2, -2);
        ctx.stroke();
        ctx.setLineDash([2, 2]);
        ctx.strokeStyle = '#9a6749';
        ctx.beginPath();
        ctx.moveTo(2, -2);
        ctx.lineTo(7, -5);
        ctx.moveTo(2, -2);
        ctx.lineTo(7, 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#e4d4ad';
        ctx.fillRect(-8, -6, 4, 2);
        ctx.restore();
      } else if (entity.id === 'object_004') {
        // A low, tidy pile of split wood and spare boards beside the inn.
        ctx.fillStyle = 'rgba(26,28,18,0.28)';
        ctx.beginPath();
        ctx.ellipse(sx + 1, sy + 7, 19, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        const logs = [
          { x: -7, y: -7, length: 25, angle: -0.12, color: '#8d603d' },
          { x: 4, y: 0, length: 28, angle: 0.08, color: '#a9794c' },
          { x: -4, y: 7, length: 23, angle: -0.06, color: '#765035' },
        ];
        for (const log of logs) {
          ctx.save();
          ctx.translate(sx + log.x, sy + log.y);
          ctx.rotate(log.angle);
          ctx.fillStyle = '#513b2b';
          ctx.fillRect(-log.length / 2 - 1, -4, log.length + 2, 8);
          ctx.fillStyle = log.color;
          ctx.fillRect(-log.length / 2, -3, log.length, 6);
          ctx.fillStyle = '#c99a67';
          ctx.fillRect(-log.length / 2, -3, 3, 6);
          ctx.fillStyle = '#69472f';
          ctx.fillRect(log.length / 2 - 3, -3, 3, 6);
          ctx.restore();
        }

        // Two spare planks are kept separately on top of the fuel wood.
        ctx.fillStyle = '#c0925c';
        ctx.fillRect(sx - 8, sy - 12, 21, 3);
        ctx.fillStyle = '#e0b77c';
        ctx.fillRect(sx - 8, sy - 12, 21, 1);
      } else {
        ctx.fillRect(sx - 3, sy - 12, 6, 24);
        ctx.fillStyle = '#e9d39a';
        ctx.fillRect(sx - 6, sy - 15, 12, 8);
      }
    } else if (entity.type === 'event') {
      const marker = this.pixelSprites.eventMarker;
      if (marker?.complete && marker.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(marker, sx - 15, sy - 15, 30, 30);
        ctx.imageSmoothingEnabled = true;
      } else {
        ctx.fillStyle = '#e8cf65';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 10);
        ctx.lineTo(sx + 10, sy);
        ctx.lineTo(sx, sy + 10);
        ctx.lineTo(sx - 10, sy);
        ctx.closePath();
        ctx.fill();
      }
    }

  }

  private drawLabels(entities: Entity[]) {
    const { ctx, canvas, camera } = this;
    type Rect = { left: number; top: number; right: number; bottom: number };
    const placed: Rect[] = [];
    const canvasRect = this.canvas.getBoundingClientRect();
    const toCanvasRect = (element: HTMLElement): Rect => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left - canvasRect.left, top: rect.top - canvasRect.top, right: rect.right - canvasRect.left, bottom: rect.bottom - canvasRect.top };
    };
    const labelScale = 1 / this.zoom;
    const toWorldRect = (rect: Rect): Rect => ({
      left: rect.left * labelScale,
      top: rect.top * labelScale,
      right: rect.right * labelScale,
      bottom: rect.bottom * labelScale,
    });
    const blocked: Rect[] = [toWorldRect(toCanvasRect(this.infoEl))];
    if (this.inspectEl.style.display !== 'none') blocked.push(toWorldRect(toCanvasRect(this.inspectEl)));

    const priority = (entity: Entity) => {
      if (entity.id === this.selectedEntityId) return 0;
      switch (entity.type) {
        case 'building': return 1;
        case 'npc': return 2;
        case 'nature': return 3;
        case 'landmark': return 4;
        case 'sign': return 5;
        case 'object': return 6;
        case 'event': return 7;
        default: return 8;
      }
    };
    // Keep the map readable at its default mobile scale. Secondary labels
    // appear as the Observer zooms in, while every entity remains tappable.
    const showSecondaryLabels = this.zoom >= 1.3;
    const sorted = [...entities].sort((a, b) => priority(a) - priority(b) || a.y - b.y);
    const overlaps = (a: Rect, b: Rect) => a.left < b.right + 7 && a.right + 7 > b.left && a.top < b.bottom + 6 && a.bottom + 6 > b.top;
    const markerAreas = entities.map((item) => {
      const position = this.displayPositions.get(item.id) ?? { x: item.x, y: item.y };
      const footprint = this.markerFootprint(item);
      return {
        id: item.id,
        rect: {
          left: position.x - camera.x - footprint.width / 2 - 5,
          top: position.y - camera.y - footprint.height / 2 - 5,
          right: position.x - camera.x + footprint.width / 2 + 5,
          bottom: position.y - camera.y + footprint.height / 2 + 5,
        },
      };
    });

    for (const entity of sorted) {
      const isPrimary = ['building', 'npc', 'nature', 'landmark'].includes(entity.type);
      if (!isPrimary && !showSecondaryLabels && entity.id !== this.selectedEntityId) continue;
      const local = ja.entities[entity.id];
      const label = local?.label ?? local?.name ?? entity.name;
      ctx.font = entity.type === 'npc' ? (12 * labelScale) + 'px sans-serif' : (11 * labelScale) + 'px sans-serif';
      const maxWidth = Math.max(84, Math.min(canvas.width - 24, 178)) * labelScale;
      let shown = label;
      if (ctx.measureText(shown).width > maxWidth) {
        const chars = Array.from(shown);
        while (chars.length > 2 && ctx.measureText(chars.join('') + '…').width > maxWidth) chars.pop();
        shown = chars.join('') + '…';
      }
      const width = ctx.measureText(shown).width;
      const sx = entity.x - camera.x;
      const sy = entity.y - camera.y;
      const baseOffsets: Array<[number, number]> = entity.type === 'npc'
        ? [[0,-54],[0,58],[54,-8],[-54,-8],[48,-52],[-48,-52],[0,-68],[64,34],[-64,34],[70,-58],[-70,-58],[0,70]]
        : entity.type === 'building'
          ? [[0,42],[0,-42],[58,0],[-58,0],[48,42],[-48,42],[72,-28],[-72,-28],[0,58],[0,-60]]
          : [[0,-34],[0,36],[48,0],[-48,0],[42,-34],[-42,-34],[0,-52],[60,28],[-60,28],[66,-42],[-66,-42],[0,54]];
      const offsets = baseOffsets.map(([dx, dy]) => [dx * labelScale, dy * labelScale] as [number, number]);

      let chosen: { anchorX: number; baselineY: number; rect: Rect } | null = null;
      for (const [dx, dy] of offsets) {
        const anchorX = Math.max(width / 2 + 9 * labelScale, Math.min(canvas.width * labelScale - width / 2 - 9 * labelScale, sx + dx));
        const baselineY = sy + dy;
        const rect = {
          left: anchorX - width / 2 - 5 * labelScale,
          top: baselineY - 12 * labelScale,
          right: anchorX + width / 2 + 5 * labelScale,
          bottom: baselineY + 4 * labelScale,
        };
        if (rect.top < 6 * labelScale || rect.bottom > canvas.height * labelScale - 6 * labelScale) continue;
        const coversOtherMarker = markerAreas.some((area) => area.id !== entity.id && overlaps(rect, area.rect));
        if (blocked.some((area) => overlaps(rect, area)) || placed.some((area) => overlaps(rect, area)) || coversOtherMarker) continue;
        chosen = { anchorX, baselineY, rect };
        break;
      }
      if (!chosen) continue;

      placed.push(chosen.rect);
      ctx.fillStyle = entity.id === this.selectedEntityId ? 'rgba(77,56,22,0.92)' : 'rgba(22,34,20,0.78)';
      ctx.fillRect(chosen.rect.left, chosen.rect.top, chosen.rect.right - chosen.rect.left, chosen.rect.bottom - chosen.rect.top);
      if (entity.id === this.selectedEntityId) {
        ctx.strokeStyle = '#e2bd72';
        ctx.lineWidth = labelScale;
        ctx.strokeRect(chosen.rect.left, chosen.rect.top, chosen.rect.right - chosen.rect.left, chosen.rect.bottom - chosen.rect.top);
      }
      ctx.fillStyle = '#f5f0df';
      ctx.textAlign = 'center';
      ctx.fillText(shown, chosen.anchorX, chosen.baselineY);
      ctx.textAlign = 'start';
    }
  }

  private drawAtmosphere() {
    const { ctx, canvas } = this;
    const t = this.elapsedMs / 1000;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Warm daylight glow from the upper-left; subtle enough to preserve sprite contrast.
    const glow = ctx.createRadialGradient(canvas.width * 0.12, canvas.height * 0.08, 4, canvas.width * 0.12, canvas.height * 0.08, Math.min(canvas.width, canvas.height) * 0.72);
    glow.addColorStop(0, 'rgba(255,232,166,0.105)');
    glow.addColorStop(0.42, 'rgba(255,220,145,0.035)');
    glow.addColorStop(1, 'rgba(255,220,145,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Eight lightweight, looping leaf/grass motes. Positions are deterministic,
    // so there is no per-frame randomness or particle allocation.
    for (let i = 0; i < 8; i++) {
      const phase = i * 1.73;
      const x = ((i * 97 + t * (7 + (i % 3) * 2)) % (canvas.width + 60)) - 30;
      const y = ((i * 131 + Math.sin(t * 0.55 + phase) * 22 + t * (2 + (i % 2))) % (canvas.height + 60)) - 30;
      const sway = Math.sin(t * 1.1 + phase) * 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 0.8 + phase) * 0.55);
      ctx.globalAlpha = 0.26 + (Math.sin(t * 1.4 + phase) + 1) * 0.10;
      ctx.fillStyle = i % 3 === 0 ? '#d8d78e' : '#a9c879';
      ctx.beginPath();
      ctx.ellipse(sway, 0, 3.2, 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private draw() {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(this.zoom, 0, 0, this.zoom, 0, 0);
    this.drawTerrain();

    // Painter's order: northern (smaller y) objects first, southern (larger y) objects last.
    // This lets foreground objects naturally overlap the objects behind them.
    // Sort by the ground-contact line, not by sprite center/top. Larger y is nearer.
    const footY = (entity: Entity) => {
      const offsets: Record<string, number> = {
        building: 12, npc: 6, sign: 5, object: 5, landmark: 10, nature: 8,
      };
      return entity.y + (offsets[entity.type] ?? 0);
    };
    const ordered = [...this.entities].sort((a, b) => footY(a) - footY(b) || a.x - b.x);
    this.drawMarkerLeaders(ordered);
    const displayed = ordered.map((entity) => {
      const position = this.displayPositions.get(entity.id) ?? { x: entity.x, y: entity.y };
      return { ...entity, x: position.x, y: position.y } as Entity;
    });
    for (const entity of displayed) this.drawEntity(entity);
    this.drawAtmosphere();
    this.drawSelectionHalo();
    ctx.setTransform(this.zoom, 0, 0, this.zoom, 0, 0);
    this.drawLabels(displayed);

    this.infoEl.textContent =
      this.regionName +
      ' | 観測者 (' +
      Math.round(this.player.x) +
      ', ' +
      Math.round(this.player.y) +
      ') | ' +
      this.entities.length +
      '件';
  }


  start() {
    let previousFrame = 0;
    const loop = (timestamp: number) => {
      const deltaMs = previousFrame ? Math.min(40, timestamp - previousFrame) : 16.67;
      previousFrame = timestamp;
      this.update(deltaMs);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
