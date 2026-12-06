import { PETS } from '../../config/content';
import { button, el } from '../dom';

export interface MenuCallbacks {
  select(index: number): void;
  start(): void;
}

export class MenuScreen {
  readonly root: HTMLDivElement;
  private readonly cards: HTMLButtonElement[] = [];

  constructor(callbacks: MenuCallbacks) {
    const cardRow = el('div', { className: 'cards', id: 'charCards' });
    PETS.forEach((pet, index) => {
      const card = el('button', {
        className: index === 0 ? 'card sel' : 'card',
        html: `<span class="emoji">${pet.emoji}</span><span class="cname">${pet.name}</span>`,
      });
      card.type = 'button';
      card.addEventListener('click', () => callbacks.select(index));
      this.cards.push(card);
      cardRow.append(card);
    });

    this.root = el('div', { className: 'overlay hidden', id: 'menu' }, [
      el('div', { className: 'title-wrap' }, [
        el('h1', { html: '過咩<span class="accent">路</span>' }),
        el('p', { text: "Hop far · don't get squashed" }),
      ]),
      el('div', { className: 'menu-bottom' }, [
        el('p', { className: 'select-label', text: 'CHOOSE YOUR RIDER' }),
        cardRow,
        button('start-btn', "LET'S HOP →", callbacks.start),
        el('p', { className: 'hint', text: 'WASD / ARROWS TO MOVE · SWIPE ON MOBILE' }),
      ]),
    ]);
  }

  show(): void {
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }

  select(index: number): void {
    this.cards.forEach((card, i) => card.classList.toggle('sel', i === index));
  }
}
