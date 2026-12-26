'use client';

/**
 * Lightweight browser-cache & chunk pre-warmer for the RenderX 3D studio.
 * Pre-fetches, decodes, and caches all textures + lazy zone JS chunks
 * during the intro loader so scrolling & clicking zones never stalls.
 */

export const WORLD_TEXTURE_URLS = [
  '/brand/xr-monogram-light.png',
  '/textures/apparel/loving-wisdom-back.webp',
  '/textures/apparel/flower-tee-back-partial.webp',
  '/textures/apparel/cinematic-black-back.webp',
  '/textures/apparel/cinematic-white-back.webp',
  '/textures/apparel/cinematic-black-crest.webp',
  '/textures/apparel/cinematic-white-crest.webp',
  '/textures/products/brewva-bag-label.webp',
  '/textures/products/brewva-cup-label.webp',
  '/textures/products/brewva-logo-mark.webp',
  '/textures/products/french-essence-label.webp',
  '/textures/products/lavie-luxe-label.webp',
  '/textures/web/screen-home-desktop.webp',
  '/textures/web/screen-portfolio-desktop.webp',
  '/textures/web/screen-home-mobile.webp',
  '/textures/web/screen-portfolio-mobile.webp',
  '/portfolio/podcasts/samarth-stage-setup.webp',
  '/portfolio/podcasts/episode-gpsir-thumb.webp',
  '/portfolio/podcasts/episode-5mineng-thumb.webp',
] as const;

let cachedPromise: Promise<void> | null = null;
const decodedImages = new Map<string, HTMLImageElement>();

function preloadImage(url: string): Promise<void> {
  if (decodedImages.has(url)) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.src = url;

    const done = () => {
      decodedImages.set(url, img);
      resolve();
    };

    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(done)
        .catch(() => {
          img.onload = done;
          img.onerror = () => resolve();
        });
    } else {
      img.onload = done;
      img.onerror = () => resolve();
    }
  });
}

export function getCachedImage(url: string): HTMLImageElement | undefined {
  return decodedImages.get(url);
}

/**
 * Pre-warms every 3D texture + all 6 lazy zone JS bundles into browser cache.
 * Safe to call multiple times; deduplicates work globally.
 */
export function preloadWorldAssets(
  onProgress?: (ratio: number) => void,
): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (cachedPromise) {
    onProgress?.(1);
    return cachedPromise;
  }

  const chunkLoaders = [
    () => import('./zones/ProductZone'),
    () => import('./zones/VideoZone'),
    () => import('./zones/PodcastZone'),
    () => import('./zones/BrandZone'),
    () => import('./zones/WebZone'),
    () => import('./ContactParticles'),
  ];

  const total = WORLD_TEXTURE_URLS.length + chunkLoaders.length;
  let completed = 0;

  const bump = () => {
    completed += 1;
    onProgress?.(Math.min(1, completed / Math.max(1, total)));
  };

  const textureJobs = WORLD_TEXTURE_URLS.map((url) =>
    preloadImage(url).finally(bump),
  );
  const chunkJobs = chunkLoaders.map((load) =>
    load()
      .catch(() => undefined)
      .finally(bump),
  );

  cachedPromise = Promise.all([...textureJobs, ...chunkJobs]).then(() => {
    onProgress?.(1);
  });

  return cachedPromise;
}
