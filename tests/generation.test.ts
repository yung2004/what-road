import { describe, expect, it } from 'vitest';
import { gameConfig } from '../src/config/game';
import { applyEarlyRule, bandLength, chooseBandType } from '../src/world/generation';
import { SeqRng } from './helpers';

describe('chooseBandType', () => {
  it('forces grass after the danger streak limit', () => {
    const type = chooseBandType(new SeqRng([0]), 0, gameConfig.generation.dangerStreakLimit, gameConfig);
    expect(type).toBe('grass');
  });

  it('picks the first weighted lane at roll 0', () => {
    expect(chooseBandType(new SeqRng([0]), 0, 0, gameConfig)).toBe('road');
  });

  it('picks grass near the top of the roll', () => {
    expect(chooseBandType(new SeqRng([0.999]), 0, 0, gameConfig)).toBe('grass');
  });
});

describe('applyEarlyRule', () => {
  it('keeps the opening rows to grass or road', () => {
    const row = gameConfig.generation.early.roadUntilRow + 1;
    expect(applyEarlyRule(new SeqRng([0.1]), 'water', row, gameConfig)).toBe('grass');
    expect(applyEarlyRule(new SeqRng([0.9]), 'rail', row, gameConfig)).toBe('road');
  });

  it('downgrades water and rails in the mixed opening', () => {
    const row = gameConfig.generation.early.mixedUntilRow + 1;
    expect(applyEarlyRule(new SeqRng([0.1]), 'water', row, gameConfig)).toBe('grass');
    expect(applyEarlyRule(new SeqRng([0.9]), 'rail', row, gameConfig)).toBe('road');
  });

  it('leaves later bands untouched', () => {
    const row = gameConfig.generation.early.mixedUntilRow - 10;
    expect(applyEarlyRule(new SeqRng([0.5]), 'water', row, gameConfig)).toBe('water');
  });
});

describe('bandLength', () => {
  it('never exceeds the configured maximum', () => {
    for (const type of ['road', 'water', 'rail', 'grass'] as const) {
      for (const roll of [0, 0.5, 0.999]) {
        const length = bandLength(new SeqRng([roll]), type, 1, gameConfig);
        expect(length).toBeGreaterThanOrEqual(1);
        expect(length).toBeLessThanOrEqual(gameConfig.generation.maxBandLength);
      }
    }
  });

  it('widens roads as difficulty rises', () => {
    const easy = bandLength(new SeqRng([0.999]), 'road', 0, gameConfig);
    const hard = bandLength(new SeqRng([0.999]), 'road', 1, gameConfig);
    expect(hard).toBeGreaterThan(easy);
  });
});
