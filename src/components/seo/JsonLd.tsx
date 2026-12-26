import { STUDIO_INFO } from '@/data/renderx';
import { SITE_METADATA } from '@/data/copy';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000'
).replace(/\/+$/, '');

export default function JsonLd() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: STUDIO_INFO.fullName,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/renderx-logo.png`,
    description: SITE_METADATA.defaultDescription,
    email: STUDIO_INFO.email,
    sameAs: [
      STUDIO_INFO.instagram,
      STUDIO_INFO.linkedin,
      STUDIO_INFO.linktree,
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c'),
      }}
    />
  );
}
