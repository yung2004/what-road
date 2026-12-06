import { describe, expect, it } from 'vitest';
import { PETS, themeForPet } from '../src/config/content';

describe('pet themes', () => {
  it('gives the polar bear the snow theme', () => {
    expect(themeForPet('polar')).toBe('snow');
  });

  it('keeps every other pet on the day theme', () => {
    for (const pet of PETS) {
      if (pet.id === 'polar') continue;
      expect(themeForPet(pet.id)).toBe('day');
    }
  });

  it('has exactly one snow pet', () => {
    expect(PETS.filter((pet) => pet.theme === 'snow').map((pet) => pet.id)).toEqual(['polar']);
  });
});
