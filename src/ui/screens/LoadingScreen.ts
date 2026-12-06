import { el } from '../dom';

export class LoadingScreen {
  readonly root: HTMLDivElement;
  private readonly bar: HTMLDivElement;
  private readonly text: HTMLDivElement;

  constructor() {
    this.bar = el('div', { className: 'load-bar', id: 'loadBar' });
    this.text = el('div', { className: 'load-txt', id: 'loadTxt', text: 'LOADING THE CREW…' });
    this.root = el('div', { className: 'overlay', id: 'loading' }, [
      el('div', { className: 'load-logo', html: '過咩<span>路</span>' }),
      el('div', { className: 'load-track' }, [this.bar]),
      this.text,
    ]);
  }

  setProgress(done: number, total: number): void {
    const pct = Math.round((done / total) * 100);
    this.bar.style.width = `${pct}%`;
    this.text.textContent = `LOADING THE CREW… ${done}/${total}`;
  }

  show(): void {
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }
}
