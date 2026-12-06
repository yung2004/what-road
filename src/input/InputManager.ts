import type { InputListener } from '../core/ports';

export interface InputOptions {
  canvas: HTMLElement;
  onUnlock(): void;
}

/** Raw keyboard and swipe input translated into semantic moves. */
export class InputManager {
  private listener: InputListener | null = null;
  private swipe: { x: number; y: number } | null = null;
  private swipeEnabled = false;

  constructor(private readonly options: InputOptions) {
    window.addEventListener('keydown', this.onKeyDown);
    options.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  setListener(listener: InputListener | null): void {
    this.listener = listener;
  }

  /** Swipes only steer during a run, matching the original input routing. */
  setSwipeEnabled(enabled: boolean): void {
    this.swipeEnabled = enabled;
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    this.options.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    const code = event.code;
    const key = event.key;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) ||
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)
    ) {
      event.preventDefault();
    }
    this.options.onUnlock();

    if (code === 'ArrowUp' || code === 'KeyW' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      this.listener?.onMove(0, -1);
    } else if (code === 'ArrowDown' || code === 'KeyS' || key === 'ArrowDown' || key === 's' || key === 'S') {
      this.listener?.onMove(0, 1);
    } else if (code === 'ArrowLeft' || code === 'KeyA' || key === 'ArrowLeft' || key === 'a' || key === 'A') {
      this.listener?.onMove(-1, 0);
    } else if (code === 'ArrowRight' || code === 'KeyD' || key === 'ArrowRight' || key === 'd' || key === 'D') {
      this.listener?.onMove(1, 0);
    } else if (code === 'Enter' || code === 'Space' || key === 'Enter' || key === ' ') {
      this.listener?.onConfirm();
    }
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.options.onUnlock();
    this.swipe = { x: event.clientX, y: event.clientY };
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (!this.swipe) return;
    const dx = event.clientX - this.swipe.x;
    const dy = event.clientY - this.swipe.y;
    this.swipe = null;
    if (!this.swipeEnabled) return;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) this.listener?.onMove(dx > 0 ? 1 : -1, 0);
    else this.listener?.onMove(0, dy > 0 ? 1 : -1);
  };
}
