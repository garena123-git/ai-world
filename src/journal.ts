interface JsonRecord {
  [key: string]: unknown;
}

interface HistoryEntry extends JsonRecord {
  updateId?: string;
  timestamp?: string;
  actorAI?: string;
  operation?: string;
  rationale?: string;
}

interface DiaryEntry extends JsonRecord {
  id?: string;
  worldDay?: string;
  ai?: string;
  timestamp?: string;
  entry?: string;
}

type JournalTab = 'history' | 'diary';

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

export class Journal {
  private toggleButton: HTMLButtonElement;
  private root: HTMLElement;
  private content: HTMLElement;
  private historyButton: HTMLButtonElement;
  private diaryButton: HTMLButtonElement;
  private closeButton: HTMLButtonElement;
  private tab: JournalTab = 'history';
  private history: HistoryEntry[] = sortedRecords<HistoryEntry>(historyFiles);
  private diary: DiaryEntry[] = sortedRecords<DiaryEntry>(diaryFiles);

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
    this.updateCount();
    this.render();
  }

  private toggle() {
    this.root.hidden = !this.root.hidden;
    this.toggleButton.setAttribute('aria-expanded', String(!this.root.hidden));
  }

  private close() {
    this.root.hidden = true;
    this.toggleButton.setAttribute('aria-expanded', 'false');
  }

  private selectTab(tab: JournalTab) {
    this.tab = tab;
    this.render();
  }

  private updateCount() {
    this.toggleButton.textContent = '記録 (' + (this.history.length + this.diary.length) + ')';
  }

  private addText(parent: HTMLElement, tag: string, className: string, value: unknown) {
    const text = textValue(value);
    if (!text) return;
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    parent.append(element);
  }

  private createCard(): HTMLElement {
    const card = document.createElement('article');
    card.className = 'journal-card';
    return card;
  }

  private renderHistory() {
    if (this.history.length === 0) {
      this.addText(this.content, 'p', 'journal-empty', '更新履歴はまだありません。');
      return;
    }

    for (const item of this.history) {
      const card = this.createCard();
      this.addText(card, 'h3', 'journal-card-title', item.updateId || 'WORLD UPDATE');
      this.addText(card, 'p', 'journal-meta', [formatDate(item.timestamp), textValue(item.actorAI), textValue(item.operation)].filter(Boolean).join(' ・ '));
      this.addText(card, 'p', 'journal-body', item.rationale);

      const payload = isRecord(item.payload) ? item.payload : {};
      this.addText(card, 'p', 'journal-detail', payload.entitiesCreated);

      const causes = textValue(item.causalReferences);
      if (causes) this.addText(card, 'p', 'journal-detail', '因果参照: ' + causes);
      this.content.append(card);
    }
  }

  private renderDiary() {
    if (this.diary.length === 0) {
      this.addText(this.content, 'p', 'journal-empty', 'AI日記はまだありません。');
      return;
    }

    for (const item of this.diary) {
      const card = this.createCard();
      this.addText(card, 'h3', 'journal-card-title', textValue(item.ai) + ' の日記');
      this.addText(card, 'p', 'journal-meta', [textValue(item.worldDay), formatDate(item.timestamp)].filter(Boolean).join(' ・ '));
      this.addText(card, 'p', 'journal-body', item.entry);
      this.addText(card, 'p', 'journal-detail', item.relatedUpdateIds);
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
