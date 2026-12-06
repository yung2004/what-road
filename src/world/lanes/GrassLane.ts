import { gameConfig } from '../../config/game';
import { Coin } from '../../entities/Coin';
import type { LaneUpdateContext } from '../context';
import { Lane, type LaneDeps } from './Lane';

/** Grass lane: decorative trees, flowers, tufts, tree colliders and coins. */
export class GrassLane extends Lane<'grass'> {
  constructor(row: number, safe: boolean, deps: LaneDeps) {
    super(row, 'grass', safe, deps);
    this.build();
  }

  update(ctx: LaneUpdateContext): void {
    const coin = this.coin;
    if (coin && !coin.collected) {
      const cfg = gameConfig.coin;
      coin.group.rotation.y += ctx.dt * cfg.spinSpeed;
      coin.group.position.y = cfg.height + Math.sin(ctx.time * cfg.bobSpeed + coin.spin) * cfg.bobAmplitude;
    }
  }

  private build(): void {
    const cfg = gameConfig;
    const grass = cfg.grass;
    const rng = this.deps.rng;
    const props = this.deps.props;
    const snowy = this.deps.theme === 'snow';

    if (this.row < grass.decorativeFromRow) {
      for (let i = 0; i < grass.decorativeTrees; i++) {
        const side = rng.next() < 0.5 ? -1 : 1;
        const x = side * rng.range(grass.decorativeTreeMinX, grass.decorativeTreeMaxX);
        const tree = props.makeTree(x, rng.range(1.05, 1.7), snowy);
        this.group.add(tree.group);
      }
    }

    if (snowy) {
      for (let i = 0; i < grass.flowers; i++) {
        props.addSnowMound(this.group, rng.range(grass.flowerXMin, grass.flowerXMax));
      }
    } else {
      for (let i = 0; i < grass.flowers; i++) {
        props.addFlower(this.group, rng.range(grass.flowerXMin, grass.flowerXMax));
      }
      for (let i = 0; i < grass.tufts; i++) {
        props.addTuft(this.group, rng.range(grass.flowerXMin, grass.flowerXMax));
      }
    }

    if (this.safe) {
      const count = rng.next() < grass.safeTreeChance ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const side = i === 0 ? -1 : 1;
        this.addTree(side * rng.range(grass.safeTreeMinX, grass.safeTreeMaxX), rng.range(0.9, 1.2));
      }
    } else {
      const count =
        rng.next() < grass.unsafeTreeNoneChance ? 0 : rng.next() < grass.unsafeTreeTwoChance ? 1 : 2;
      for (let i = 0; i < count; i++) {
        this.addTree(rng.range(grass.unsafeTreeMinX, grass.unsafeTreeMaxX), rng.range(0.85, 1.25));
      }
    }

    const coinCfg = cfg.coin;
    if (this.row < coinCfg.minRow && rng.next() < coinCfg.chance) {
      const x = Math.round(rng.range(coinCfg.xMin, coinCfg.xMax) / coinCfg.grid) * coinCfg.grid;
      if (this.trees.every((tree) => Math.abs(tree.x - x) > coinCfg.treeClearance)) {
        const group = props.createCoinMesh();
        group.position.set(x, coinCfg.height, 0);
        this.group.add(group);
        this.coin = new Coin(group, x, this.z, rng.range(0, 6));
      }
    }
  }

  private addTree(x: number, scale: number): void {
    const tree = this.deps.props.makeTree(x, scale, this.deps.theme === 'snow');
    this.group.add(tree.group);
    this.trees.push({ x, z: this.z, r: tree.radius });
  }
}
