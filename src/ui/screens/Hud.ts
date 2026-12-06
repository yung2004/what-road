import { el } from '../dom';

/** Score / best / coins pills. */
export class Hud {
  readonly root: HTMLDivElement;
  private readonly scoreEl: HTMLSpanElement;
  private readonly bestEl: HTMLSpanElement;
  private readonly coinEl: HTMLSpanElement;

  constructor() {
    this.scoreEl = el('span', { className: 'val', id: 'scoreVal', text: '0' });
    this.bestEl = el('span', { className: 'val', id: 'bestVal', text: '0' });
    this.coinEl = el('span', { className: 'val', id: 'coinVal', text: '0' });

    this.root = el('div', { className: 'hidden', id: 'hud' }, [
      el('div', { className: 'hud-left' }, [
        el('div', { className: 'pill score' }, [
          el('span', { className: 'lbl', text: 'SCORE' }),
          this.scoreEl,
        ]),
      ]),
      el('div', { className: 'hud-right' }, [
        el('div', { className: 'pill' }, [el('span', { className: 'lbl', text: 'BEST' }), this.bestEl]),
        el('div', { className: 'pill coin' }, [
          el('span', { className: 'coin-dot' }),
          this.coinEl,
        ]),
      ]),
    ]);
  }

  show(): void {
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }

  setScore(score: number): void {
    this.scoreEl.textContent = String(score);
  }

  setBest(best: number): void {
    this.bestEl.textContent = String(best);
  }

  setCoins(coins: number): void {
    this.coinEl.textContent = String(coins);
  }

  popScore(): void {
    this.scoreEl.classList.remove('pop');
    void this.scoreEl.offsetWidth;
    this.scoreEl.classList.add('pop');
  }
}
