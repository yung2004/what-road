import type { RunResult } from '../../core/types';
import { button, el } from '../dom';

export interface GameOverCallbacks {
  restart(): void;
  menu(): void;
}

export class GameOverScreen {
  readonly root: HTMLDivElement;
  private readonly title: HTMLHeadingElement;
  private readonly score: HTMLSpanElement;
  private readonly best: HTMLSpanElement;
  private readonly coins: HTMLSpanElement;
  private readonly newBest: HTMLDivElement;

  constructor(callbacks: GameOverCallbacks) {
    this.title = el('h2', { className: 'over-title', id: 'overTitle', text: 'Squashed!' });
    this.newBest = el('div', { className: 'newbest hidden', id: 'newBest', text: 'NEW BEST!' });
    this.score = el('span', { className: 'v', id: 'overScore', text: '0' });
    this.best = el('span', { className: 'v', id: 'overBest', text: '0' });
    this.coins = el('span', { className: 'v', id: 'overCoins', text: '0' });

    this.root = el('div', { className: 'overlay hidden', id: 'gameover' }, [
      el('div', { className: 'over-panel' }, [
        el('div', { className: 'over-kicker', text: 'RUN OVER' }),
        this.title,
        this.newBest,
        el('div', { className: 'stats' }, [
          el('div', { className: 'stat' }, [el('span', { className: 'k', text: 'SCORE' }), this.score]),
          el('div', { className: 'stat' }, [el('span', { className: 'k', text: 'BEST' }), this.best]),
          el('div', { className: 'stat gold' }, [el('span', { className: 'k', text: 'COINS' }), this.coins]),
        ]),
        el('div', { className: 'over-actions' }, [
          button('start-btn', 'RUN AGAIN', callbacks.restart),
          button('ghost-btn', 'CHANGE PET', callbacks.menu),
        ]),
      ]),
    ]);
  }

  show(result: RunResult): void {
    this.title.textContent =
      result.deathType === 'drown' ? 'Splash!' : result.deathType === 'train' ? 'Train wreck!' : 'Squashed!';
    this.score.textContent = String(result.score);
    this.best.textContent = String(result.best);
    this.coins.textContent = String(result.coins);
    this.newBest.classList.toggle('hidden', !result.isNewBest);
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }
}
