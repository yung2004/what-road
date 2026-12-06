import { el } from '../dom';

export type DpadMove = (dx: number, dz: number) => void;

export class Dpad {
  readonly root: HTMLDivElement;

  constructor(onMove: DpadMove) {
    const buttons: Array<[string, string, number, number]> = [
      ['up', '▲', 0, -1],
      ['left', '◀', -1, 0],
      ['right', '▶', 1, 0],
      ['down', '▼', 0, 1],
    ];

    this.root = el('div', { className: 'hidden', id: 'dpad' });
    for (const [className, glyph, dx, dz] of buttons) {
      const node = el('button', { className, text: glyph });
      node.type = 'button';
      node.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        onMove(dx, dz);
      });
      this.root.append(node);
    }
  }

  show(): void {
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }
}
