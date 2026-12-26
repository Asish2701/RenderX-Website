import { ImageResponse } from 'next/og';

export const alt = 'RenderX Visuals — YOUR IMAGINATION. OUR CREATION.';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 84px',
          backgroundColor: '#050505',
          backgroundImage:
            'radial-gradient(circle at 82% 24%, rgba(225, 29, 46, 0.36) 0%, rgba(127, 29, 29, 0.2) 32%, rgba(5, 5, 5, 0) 64%), radial-gradient(circle at 12% 88%, rgba(248, 227, 199, 0.1) 0%, rgba(5, 5, 5, 0) 52%)',
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          color: '#F8E3C7',
          position: 'relative',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '9999px',
                backgroundColor: '#E11D2E',
              }}
            />
            <span
              style={{
                fontSize: '20px',
                fontWeight: 600,
                letterSpacing: '0.26em',
                textTransform: 'uppercase',
                color: '#F8E3C7',
              }}
            >
              RENDERX VISUALS
            </span>
          </div>

          <span
            style={{
              fontSize: '16px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#A1A1AA',
            }}
          >
            VIDEO · MOTION · BRANDING · 3D WEB
          </span>
        </div>

        {/* Centerpiece lockup */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
          }}
        >
          <div
            style={{
              fontSize: '84px',
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: '-0.03em',
              color: '#F8E3C7',
              display: 'flex',
            }}
          >
            RENDERX VISUALS
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
            }}
          >
            <div
              style={{
                width: '64px',
                height: '4px',
                backgroundColor: '#E11D2E',
                borderRadius: '2px',
              }}
            />
            <span
              style={{
                fontSize: '28px',
                fontWeight: 600,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
              }}
            >
              YOUR IMAGINATION. OUR CREATION.
            </span>
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#A1A1AA',
          }}
        >
          <span>renderx.vs@gmail.com</span>
          <span style={{ color: '#F8E3C7' }}>@renderx.visuals</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
