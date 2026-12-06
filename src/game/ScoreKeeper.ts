import type { BestScoreStore } from '../core/ports';
import type { DeathType, RunResult } from '../core/types';

export interface ScoreUpdate {
  scored: boolean;
  newBest: boolean;
}

/** Run score, coins and best-score persistence. */
export class ScoreKeeper {
  score = 0;
  coins = 0;
  best = 0;
  beatBest = false;

  constructor(private readonly store: BestScoreStore) {
    this.best = store.load();
  }

  reset(): void {
    this.score = 0;
    this.coins = 0;
    this.beatBest = false;
  }

  updateFromRow(row: number): ScoreUpdate {
    const next = Math.max(0, -row);
    if (next <= this.score) return { scored: false, newBest: false };

    this.score = next;
    let newBest = false;
    if (next > this.best) {
      this.best = next;
      this.beatBest = true;
      this.store.save(this.best);
      newBest = true;
    }
    return { scored: true, newBest };
  }

  addCoin(): void {
    this.coins++;
  }

  finalize(deathType: DeathType): RunResult {
    return {
      score: this.score,
      best: this.best,
      coins: this.coins,
      deathType,
      isNewBest: this.beatBest,
    };
  }
}
