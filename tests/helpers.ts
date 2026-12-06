import * as THREE from 'three';
import type { Rng } from '../src/core/rng';
import type {
  BestScoreStore,
  Effects,
  GameUi,
  IModelFactory,
  Sfx,
} from '../src/core/ports';
import type { RunResult } from '../src/core/types';
import type { AnyLane } from '../src/world/LaneFactory';
import type { WorldPort, WorldUpdateContext } from '../src/world/WorldPort';

/** Deterministic RNG: consumes the supplied values, then repeats the last one. */
export class SeqRng implements Rng {
  private index = 0;

  constructor(private readonly values: number[] = [0.5]) {}

  next(): number {
    const value = this.values[Math.min(this.index, this.values.length - 1)] ?? 0.5;
    this.index++;
    return value;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)] as T;
  }
}

export class FakeStore implements BestScoreStore {
  saved: number | null = null;

  constructor(public value = 0) {}

  load(): number {
    return this.value;
  }

  save(best: number): void {
    this.value = best;
    this.saved = best;
  }
}

export class FakeSfx implements Sfx {
  hops = 0;
  lands = 0;
  coins = 0;
  crashes = 0;
  splashes = 0;
  horns = 0;
  selects = 0;
  bumps = 0;
  overs = 0;

  unlock(): void {}
  hop(): void {
    this.hops++;
  }
  land(): void {
    this.lands++;
  }
  coin(): void {
    this.coins++;
  }
  crash(): void {
    this.crashes++;
  }
  splash(): void {
    this.splashes++;
  }
  horn(): void {
    this.horns++;
  }
  select(): void {
    this.selects++;
  }
  bump(): void {
    this.bumps++;
  }
  over(): void {
    this.overs++;
  }
}

export class FakeEffects implements Effects {
  bursts: Array<{ x: number; z: number }> = [];
  shakes: number[] = [];

  burst(x: number, _y: number, z: number): void {
    this.bursts.push({ x, z });
  }

  shake(amount: number): void {
    this.shakes.push(amount);
  }
}

export class FakeUi implements GameUi {
  score = 0;
  best = 0;
  coins = 0;
  hudVisible = false;
  pops = 0;
  result: RunResult | null = null;

  showHud(): void {
    this.hudVisible = true;
  }
  hideHud(): void {
    this.hudVisible = false;
  }
  setScore(score: number): void {
    this.score = score;
  }
  setBest(best: number): void {
    this.best = best;
  }
  setCoins(coins: number): void {
    this.coins = coins;
  }
  popScore(): void {
    this.pops++;
  }
  showGameOver(result: RunResult): void {
    this.result = result;
  }
}

export const fakeModels: IModelFactory = {
  create: () => new THREE.Group(),
  createRailPiece: () => new THREE.Group(),
};

export class FakeWorld implements WorldPort {
  private readonly map = new Map<number, AnyLane>();
  resetCalls = 0;
  updateCalls = 0;
  cleared = 0;

  get lanes(): Iterable<AnyLane> {
    return this.map.values();
  }

  setLane(lane: unknown): void {
    this.map.set((lane as { row: number }).row, lane as AnyLane);
  }

  laneAt(row: number): AnyLane | undefined {
    return this.map.get(row);
  }

  reset(): void {
    this.resetCalls++;
    this.map.clear();
  }

  update(_ctx: WorldUpdateContext): void {
    this.updateCalls++;
  }

  clear(): void {
    this.cleared++;
    this.map.clear();
  }
}

export function laneStub(data: Record<string, unknown>): AnyLane {
  return data as unknown as AnyLane;
}
