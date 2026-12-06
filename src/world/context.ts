import type { Log } from '../entities/Log';

/** Per-frame data lanes need from the rest of the game. */
export interface LaneUpdateContext {
  dt: number;
  time: number;
  cameraX: number;
  playerX: number;
  playerRow: number;
  ridingLog: Log | null;
  /** Shared horn cooldown so two rail lanes do not honk over each other. */
  tryHorn(time: number): void;
}
