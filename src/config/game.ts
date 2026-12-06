/**
 * All gameplay tuning and balance values live here.
 * Systems read this object; they never hard-code balance numbers.
 */
export interface GameConfig {
  tile: number;
  playHalf: number;
  worldWidth: number;
  laneTop: number;
  waterTop: number;

  player: {
    hopDuration: number;
    hopHeight: number;
    landSquash: number;
    squashRecover: number;
    queuedMoveTtl: number;
    radius: number;
    treePad: number;
    drownLimitPad: number;
  };

  generation: {
    startRow: number;
    startSafeRow: number;
    firstBandRow: number;
    initialAheadRow: number;
    initialBandGuard: number;
    aheadRows: number;
    behindRows: number;
    maxBandsPerFrame: number;
    maxBandLength: number;
    dangerStreakLimit: number;
    weights: Record<'road' | 'water' | 'rail' | 'grass', { base: number; perDifficulty: number }>;
    band: {
      roadBase: number;
      roadPerDifficulty: number;
      waterExtraChance: number;
      waterExtraPerDifficulty: number;
      waterThirdChance: number;
      waterThirdDifficulty: number;
      railExtraChance: number;
      railExtraDifficulty: number;
      grassExtraChance: number;
    };
    early: {
      roadUntilRow: number;
      mixedUntilRow: number;
      grassChance: number;
      safeChance: number;
    };
  };

  road: {
    speedBase: number;
    speedRandom: number;
    speedPerDifficulty: number;
    gapMinBase: number;
    gapMinPerDifficulty: number;
    gapMaxBase: number;
    gapMaxPerDifficulty: number;
    spawnTimerMin: number;
    spawnTimerMax: number;
    initialCount: number;
    initialSpacing: number;
    initialJitter: number;
    spawnDistance: number;
    despawnDistance: number;
    carLength: number;
    carScaleMin: number;
    carScaleMax: number;
    spawnGap: number;
  };

  water: {
    speedBase: number;
    speedRandom: number;
    speedPerDifficulty: number;
    spawnTimerMin: number;
    spawnTimerMax: number;
    initialCount: number;
    initialSpacing: number;
    initialJitter: number;
    spawnDistance: number;
    despawnDistance: number;
    logLengthMin: number;
    logLengthMax: number;
    logThickMin: number;
    logThickMax: number;
    spawnGapBase: number;
    spawnGapRandomMin: number;
    spawnGapRandomMax: number;
    rideLimitPad: number;
    bobAmplitude: number;
    bobSpeed: number;
  };

  rail: {
    speedBase: number;
    speedRandom: number;
    speedPerDifficulty: number;
    warnBase: number;
    warnPerDifficulty: number;
    warnMin: number;
    timerMin: number;
    timerMax: number;
    resetTimerMin: number;
    resetTimerMax: number;
    spawnDistance: number;
    despawnDistance: number;
    tiles: number;
    width: number;
    carriageGap: number;
    carriagesMin: number;
    extraCarriageChance: number;
    hornRangeRows: number;
    hornCooldown: number;
    warningSpriteXs: number[];
    lampXs: number[];
    warnBlinkSpeed: number;
    warnSpriteBlinkSpeed: number;
    warnScaleBase: number;
    warnScaleAmp: number;
  };

  grass: {
    decorativeTrees: number;
    decorativeFromRow: number;
    decorativeTreeMinX: number;
    decorativeTreeMaxX: number;
    flowers: number;
    tufts: number;
    safeTreeMinX: number;
    safeTreeMaxX: number;
    safeTreeChance: number;
    unsafeTreeMinX: number;
    unsafeTreeMaxX: number;
    unsafeTreeNoneChance: number;
    unsafeTreeTwoChance: number;
    flowerXMin: number;
    flowerXMax: number;
    flowerZJitter: number;
    tuftZJitter: number;
  };

  coin: {
    chance: number;
    minRow: number;
    xMin: number;
    xMax: number;
    grid: number;
    treeClearance: number;
    collectRadius: number;
    height: number;
    bobAmplitude: number;
    bobSpeed: number;
    spinSpeed: number;
    pickupRowRange: number;
  };

  scoring: {
    maxDifficultyScore: number;
    deathDuration: number;
  };

  model: {
    petHeight: number;
    carLength: number;
    trainLength: number;
    railWidth: number;
  };
}

export const gameConfig: GameConfig = {
  tile: 2,
  playHalf: 16,
  worldWidth: 140,
  laneTop: 0.1,
  waterTop: 0.02,

  player: {
    hopDuration: 0.17,
    hopHeight: 0.9,
    landSquash: 0.26,
    squashRecover: 14,
    queuedMoveTtl: 0.24,
    radius: 0.3,
    treePad: 0.38,
    drownLimitPad: 2.5,
  },

  generation: {
    startRow: 8,
    startSafeRow: -3,
    firstBandRow: -4,
    initialAheadRow: -46,
    initialBandGuard: 40,
    aheadRows: 44,
    behindRows: 10,
    maxBandsPerFrame: 12,
    maxBandLength: 4,
    dangerStreakLimit: 2,
    weights: {
      road: { base: 42, perDifficulty: 6 },
      water: { base: 20, perDifficulty: 8 },
      rail: { base: 10, perDifficulty: 10 },
      grass: { base: 28, perDifficulty: -24 },
    },
    band: {
      roadBase: 1.6,
      roadPerDifficulty: 2.2,
      waterExtraChance: 0.3,
      waterExtraPerDifficulty: 0.3,
      waterThirdChance: 0.3,
      waterThirdDifficulty: 0.65,
      railExtraChance: 0.35,
      railExtraDifficulty: 0.5,
      grassExtraChance: 0.45,
    },
    early: {
      roadUntilRow: -8,
      mixedUntilRow: -16,
      grassChance: 0.55,
      safeChance: 0.6,
    },
  },

  road: {
    speedBase: 3.6,
    speedRandom: 2.4,
    speedPerDifficulty: 0.55,
    gapMinBase: 6,
    gapMinPerDifficulty: 2.5,
    gapMaxBase: 14,
    gapMaxPerDifficulty: 6,
    spawnTimerMin: 0.4,
    spawnTimerMax: 1.8,
    initialCount: 3,
    initialSpacing: 24,
    initialJitter: 4,
    spawnDistance: 34,
    despawnDistance: 46,
    carLength: 2.35,
    carScaleMin: 0.94,
    carScaleMax: 1.06,
    spawnGap: 2.35,
  },

  water: {
    speedBase: 1,
    speedRandom: 1.3,
    speedPerDifficulty: 0.45,
    spawnTimerMin: 0.2,
    spawnTimerMax: 1,
    initialCount: 4,
    initialSpacing: 18,
    initialJitter: 2,
    spawnDistance: 34,
    despawnDistance: 46,
    logLengthMin: 3,
    logLengthMax: 5.2,
    logThickMin: 0.85,
    logThickMax: 1.12,
    spawnGapBase: 4,
    spawnGapRandomMin: 2,
    spawnGapRandomMax: 5,
    rideLimitPad: 2.5,
    bobAmplitude: 0.015,
    bobSpeed: 7,
  },

  rail: {
    speedBase: 30,
    speedRandom: 12,
    speedPerDifficulty: 14,
    warnBase: 1.5,
    warnPerDifficulty: 0.5,
    warnMin: 0.8,
    timerMin: 0.8,
    timerMax: 4,
    resetTimerMin: 1.7,
    resetTimerMax: 3.8,
    spawnDistance: 46,
    despawnDistance: 54,
    tiles: 12,
    width: 1.6,
    carriageGap: 3.15,
    carriagesMin: 2,
    extraCarriageChance: 0.4,
    hornRangeRows: 14,
    hornCooldown: 0.8,
    warningSpriteXs: [-11, 0, 11],
    lampXs: [-26, 26],
    warnBlinkSpeed: 26,
    warnSpriteBlinkSpeed: 18,
    warnScaleBase: 1.4,
    warnScaleAmp: 0.14,
  },

  grass: {
    decorativeTrees: 2,
    decorativeFromRow: -5,
    decorativeTreeMinX: 22,
    decorativeTreeMaxX: 33,
    flowers: 5,
    tufts: 4,
    safeTreeMinX: 9,
    safeTreeMaxX: 15,
    safeTreeChance: 0.5,
    unsafeTreeMinX: -15.5,
    unsafeTreeMaxX: 15.5,
    unsafeTreeNoneChance: 0.45,
    unsafeTreeTwoChance: 0.55,
    flowerXMin: -16,
    flowerXMax: 16,
    flowerZJitter: 0.7,
    tuftZJitter: 0.8,
  },

  coin: {
    chance: 0.55,
    minRow: -1,
    xMin: -15,
    xMax: 15,
    grid: 2,
    treeClearance: 1.9,
    collectRadius: 0.85,
    height: 1.05,
    bobAmplitude: 0.07,
    bobSpeed: 3,
    spinSpeed: 2.2,
    pickupRowRange: 1,
  },

  scoring: {
    maxDifficultyScore: 90,
    deathDuration: 1.15,
  },

  model: {
    petHeight: 1.55,
    carLength: 2.35,
    trainLength: 2.9,
    railWidth: 1.6,
  },
};
