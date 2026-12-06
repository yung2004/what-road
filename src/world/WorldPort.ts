import type { LaneUpdateContext } from './context';
import type { AnyLane } from './LaneFactory';

/** Frame data supplied by the game; the world adds the horn gate itself. */
export type WorldUpdateContext = Omit<LaneUpdateContext, 'tryHorn'>;

/** Boundary systems use to read and advance the world. */
export interface WorldPort {
  reset(playerX: number, playerZ: number): void;
  update(ctx: WorldUpdateContext): void;
  laneAt(row: number): AnyLane | undefined;
  readonly lanes: Iterable<AnyLane>;
  clear(): void;
}
