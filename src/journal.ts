interface JsonRecord {
  [key: string]: unknown;
}

interface HistoryEntry extends JsonRecord {
  updateId?: string;
  timestamp?: string;
  actorAI?: string;
  operation?: string;
  rationale?: string;
  targetId?: string | null;
  payload?: JsonRecord;
}

interface DiaryEntry extends JsonRecord {
  id?: string;
  worldDay?: string;
  ai?: string;
  timestamp?: string;
  entry?: string;
}

interface JournalLocale {
  title: string;
  historyTab: string;
  diaryTab: string;
  close: string;
  emptyHistory: string;
  emptyDiary: string;
  relatedHeading: string;
  noRelated: string;
  showAll: string;
  original: string;
  fields: {
    author: string;
    operation: string;
    relatedEntities: string;
    causes: string;
  };
  operations: Record<string, string>;
  history: Record<string, { title: string; rationale: string }>;
  diary: Record<string, { title: string; entry: string }>;
  entityNames: Record<string, string>;
}

import japaneseLocale from '../locales/ja.json';

const locale = (japaneseLocale as unknown as { journal: JournalLocale }).journal;

const historyFiles = import.meta.glob('../history/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const diaryFiles = import.meta.glob('../diary/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textValue(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ');
  return '';
}

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ja-JP');
}

function sortedRecords<T extends JsonRecord>(files: Record<string, unknown>): T[] {
  return Object.values(files)
    .filter(isRecord)
    .sort((a, b) => textValue(b.timestamp).localeCompare(textValue(a.timestamp))) as T[];
}

function idArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

export class Journal {
  private toggleButton: HTMLButtonElement;
  private root: HTMLElement;
  private content: HTMLElement;
  private historyButton: HTMLButtonElement;
  private diaryButton: HTMLButtonElement;
  private closeButton: HTMLButtonElement;
  private tab: 'history' | 'diary' = 'history';
  private history: HistoryEntry[] = sortedRecords<HistoryEntry>(historyFiles);
  private diary: DiaryEntry[] = sortedRecords<DiaryEntry>(diaryFiles);
  private entityFilter: string | null = null;

  constructor(
    toggleButton: HTMLButtonElement,
    root: HTMLElement,
    content: HTMLElement,
    historyButton: HTMLButtonElement,
    diaryButton: HTMLButtonElement,
    closeButton: HTMLButtonElement,
  ) {
    this.toggleButton = toggleButton;
    this.root = root;
    this.content = content;
    this.historyButton = historyButton;
    this.diaryButton = diaryButton;
    this.closeButton = closeButton;

    this.toggleButton.addEventListener('click', () => this.toggle());
    this.closeButton.addEventListener('click', () => this.close());
    this.historyButton.addEventListener('click', () => this.selectTab('history'));
    this.diaryButton.addEventListener('click', () => this.selectTab('diary'));
    this.toggleButton.textContent = '記録 (' + (this.history.length + this.diary.length) + ')';
    this.render();
  }

  showForEntity(entityId: string) {
    this.entityFilter = entityId;
    this.tab = 'history';
    this.root.hidden = false;
    this.toggleButton.setAttribute('aria-expanded', 'true');
    this.render();
  }

  private toggle() {
    this.root.hidden = !this.root.hidden;
    this.toggleButton.setAttribute('aria-expanded', String(!this.root.hidden));
    if (!this.root.hidden) {
      this.entityFilter = null;
      this.render();
    }
  }

  private close() {
    this.root.hidden = true;
    this.toggleButton.setAttribute('aria-expanded', 'false');
  }

  private selectTab(tab: 'history' | 'diary') {
    this.tab = tab;
    if (tab === 'diary') this.entityFilter = null;
    this.render();
  }

  private addText(parent: HTMLElement, tag: string, className: string, value: unknown) {
    const text = textValue(value);
    if (!text) return;
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    parent.append(element);
    return element;
  }

  private createCard(): HTMLElement {
    const card = document.createElement('article');
    card.className = 'journal-card';
    return card;
  }

  private entityNames(ids: string[]): string {
    return ids.map((id) => locale.entityNames[id] ?? id).join('、');
  }

  private matchesEntity(item: HistoryEntry, entityId: string): boolean {
    if (item.targetId === entityId) return true;
    const payload = isRecord(item.payload) ? item.payload : {};
    const referenced = [
      ...idArray(payload.entitiesCreated),
      ...idArray(payload.entitiesUpdated),
      ...idArray(payload.entitiesArchived),
      ...idArray(payload.entitiesRestored),
    ];
    return referenced.includes(entityId);
  }

  private renderHistory() {
    const records = this.entityFilter
      ? this.history.filter((item) => this.matchesEntity(item, this.entityFilter!))
      : this.history;

    if (this.entityFilter) {
      const filterBar = document.createElement('div');
      filterBar.className = 'journal-filter';
      this.addText(filterBar, 'span', 'journal-filter-label', locale.relatedHeading + '：' + (locale.entityNames[this.entityFilter] ?? this.entityFilter));
      const showAll = document.createElement('button');
      showAll.type = 'button';
      showAll.className = 'journal-show-all';
      showAll.textContent = locale.showAll;
      showAll.addEventListener('click', () => {
        this.entityFilter = null;
        this.render();
      });
      filterBar.append(showAll);
      this.content.append(filterBar);
    }

    if (records.length === 0) {
      this.addText(this.content, 'p', 'journal-empty', this.entityFilter ? locale.noRelated : locale.emptyHistory);
      return;
    }

    for (const item of records) {
      const card = this.createCard();
      const localized = item.updateId ? locale.history[item.updateId] : undefined;
      this.addText(card, 'h3', 'journal-card-title', localized?.title ?? item.updateId ?? 'WORLD UPDATE');
      const operation = typeof item.operation === 'string'
        ? locale.operations[item.operation] ?? item.operation
        : '';
      this.addText(card, 'p', 'journal-meta', [
        formatDate(item.timestamp),
        item.actorAI ? locale.fields.author + '：' + textValue(item.actorAI) : '',
        operation ? locale.fields.operation + '：' + operation : '',
      ].filter(Boolean).join(' ・ '));

      if (localized?.rationale) {
        this.addText(card, 'p', 'journal-body', localized.rationale);
        if (item.rationale && item.rationale !== localized.rationale) {
          this.addText(card, 'p', 'journal-original', locale.original + '：' + textValue(item.rationale));
        }
      } else {
        this.addText(card, 'p', 'journal-body', item.rationale);
      }

      const payload = isRecord(item.payload) ? item.payload : {};
      const created = idArray(payload.entitiesCreated);
      if (created.length) {
        this.addText(card, 'p', 'journal-detail', locale.fields.relatedEntities + '：' + this.entityNames(created));
      }
      const causes = idArray(item.causalReferences);
      if (causes.length) {
        this.addText(card, 'p', 'journal-detail', locale.fields.causes + '：' + causes.map((id) => locale.history[id]?.title ?? id).join('、'));
      }
      this.content.append(card);
    }
  }

  private renderDiary() {
    if (this.diary.length === 0) {
      this.addText(this.content, 'p', 'journal-empty', locale.emptyDiary);
      return;
    }

    for (const item of this.diary) {
      const card = this.createCard();
      const localized = item.id ? locale.diary[item.id] : undefined;
      this.addText(card, 'h3', 'journal-card-title', localized?.title ?? (textValue(item.ai) + ' の日記'));
      this.addText(card, 'p', 'journal-meta', [
        textValue(item.worldDay),
        formatDate(item.timestamp),
      ].filter(Boolean).join(' ・ '));
      if (localized?.entry) {
        this.addText(card, 'p', 'journal-body', localized.entry);
        if (item.entry && item.entry !== localized.entry) {
          this.addText(card, 'p', 'journal-original', locale.original + '：' + textValue(item.entry));
        }
      } else {
        this.addText(card, 'p', 'journal-body', item.entry);
      }
      const related = idArray(item.relatedUpdateIds);
      if (related.length) {
        this.addText(card, 'p', 'journal-detail', '関連する更新：' + related.map((id) => locale.history[id]?.title ?? id).join('、'));
      }
      this.content.append(card);
    }
  }

  private render() {
    this.content.replaceChildren();
    this.historyButton.classList.toggle('active', this.tab === 'history');
    this.diaryButton.classList.toggle('active', this.tab === 'diary');
    if (this.tab === 'history') this.renderHistory();
    else this.renderDiary();
  }
}
