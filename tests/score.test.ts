import { describe, expect, it } from 'vitest';
import { difficultyFor } from '../src/game/Difficulty';
import { ScoreKeeper } from '../src/game/ScoreKeeper';
import { FakeStore } from './helpers';

describe('difficultyFor', () => {
  it('clamps to the configured score range', () => {
    expect(difficultyFor(0)).toBe(0);
    expect(difficultyFor(45)).toBeCloseTo(0.5);
    expect(difficultyFor(90)).toBe(1);
    expect(difficultyFor(500)).toBe(1);
  });
});

describe('ScoreKeeper', () => {
  it('scores forward rows only', () => {
    const score = new ScoreKeeper(new FakeStore(0));
    expect(score.updateFromRow(2)).toEqual({ scored: false, newBest: false });
    expect(score.updateFromRow(-5)).toEqual({ scored: true, newBest: true });
    expect(score.score).toBe(5);
    expect(score.updateFromRow(-4)).toEqual({ scored: false, newBest: false });
  });

  it('persists a new best immediately and once per run', () => {
    const store = new FakeStore(10);
    const score = new ScoreKeeper(store);
    expect(score.updateFromRow(-8)).toEqual({ scored: true, newBest: false });
    expect(store.saved).toBeNull();

    expect(score.updateFromRow(-12)).toEqual({ scored: true, newBest: true });
    expect(store.saved).toBe(12);
    expect(score.best).toBe(12);
  });

  it('finalizes a run result and resets run state but not best', () => {
    const score = new ScoreKeeper(new FakeStore(3));
    score.updateFromRow(-7);
    score.addCoin();
    score.addCoin();
    const result = score.finalize('drown');
    expect(result).toEqual({ score: 7, best: 7, coins: 2, deathType: 'drown', isNewBest: true });

    score.reset();
    expect(score.score).toBe(0);
    expect(score.coins).toBe(0);
    expect(score.best).toBe(7);
    expect(score.beatBest).toBe(false);
  });
});
