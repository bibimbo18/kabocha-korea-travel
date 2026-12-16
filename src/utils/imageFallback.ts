import type { SyntheticEvent } from 'react';

export const KOREA_FALLBACK_IMAGE = '/korea-travel-map.jpg';

export const useImageFallback = (fallback = KOREA_FALLBACK_IMAGE) =>
  (event: SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = fallback;
  };
