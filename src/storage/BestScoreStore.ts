import type { BestScoreStore } from '../core/ports';

export const BEST_KEY = 'what_road_best_v1';

export class LocalBestScoreStore implements BestScoreStore {
  constructor(private readonly key = BEST_KEY) {}

  load(): number {
    try {
      return parseInt(localStorage.getItem(this.key) ?? '0', 10) || 0;
    } catch {
      return 0;
    }
  }

  save(best: number): void {
    try {
      localStorage.setItem(this.key, String(best));
    } catch {
      // Private-mode or quota failures are non-fatal.
    }
  }
}
