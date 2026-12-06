export const IS_TOUCH =
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);

export const IS_SMALL =
  typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 720;
