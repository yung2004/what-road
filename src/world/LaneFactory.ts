import type { LaneType } from '../core/types';
import { GrassLane } from './lanes/GrassLane';
import { RailLane } from './lanes/RailLane';
import { RoadLane } from './lanes/RoadLane';
import { WaterLane } from './lanes/WaterLane';
import type { LaneDeps } from './lanes/Lane';

export type AnyLane = GrassLane | RoadLane | WaterLane | RailLane;

/** Discriminated construction of the concrete lane subclass. */
export function createLane(row: number, type: LaneType, safe: boolean, deps: LaneDeps): AnyLane {
  switch (type) {
    case 'grass':
      return new GrassLane(row, safe, deps);
    case 'road':
      return new RoadLane(row, safe, deps);
    case 'water':
      return new WaterLane(row, safe, deps);
    case 'rail':
      return new RailLane(row, safe, deps);
  }
}
