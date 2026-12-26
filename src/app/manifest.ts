import type { MetadataRoute } from 'next';
import { SITE_METADATA } from '@/data/copy';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_METADATA.brandName,
    short_name: 'RenderX',
    description: SITE_METADATA.defaultDescription,
    start_url: '/',
    display: 'standalone',
    background_color: '#050505',
    theme_color: '#050505',
    icons: [
      {
        src: '/brand/xr-monogram-light.png',
        sizes: '512x392',
        type: 'image/png',
      },
      {
        src: '/brand/renderx-logo.png',
        sizes: '1024x576',
        type: 'image/png',
      },
    ],
  };
}
