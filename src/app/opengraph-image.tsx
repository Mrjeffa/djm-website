import { ImageResponse } from 'next/og';
import { BEDRIJF } from '@/lib/site';

export const runtime = 'edge';
export const alt = `${BEDRIJF.naam}, motorzaak in ${BEDRIJF.plaats}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ROOD = '#E31E24';
// "MST Motor Service Tholen" → "MOTOR SERVICE THOLEN" voor onder de streep in het embleem
const ONDERTITEL = BEDRIJF.naam.replace(BEDRIJF.kort, '').trim().toUpperCase();

// Het ovale embleem uit het logo, nagebouwd in CSS: geen los bestand nodig op de edge.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0B0B0C', color: '#fff', padding: 72, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', width: 120, height: 12, background: ROOD }} />
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 440, height: 230, flexShrink: 0, borderRadius: '50%', border: `10px solid ${ROOD}`, background: '#111111' }}>
            <div style={{ display: 'flex', fontSize: 116, fontWeight: 800, letterSpacing: -2, lineHeight: 1 }}>{BEDRIJF.kort}</div>
            <div style={{ display: 'flex', width: 250, height: 5, marginTop: 12, background: ROOD }} />
            <div style={{ display: 'flex', fontSize: 17, marginTop: 12, letterSpacing: 3 }}>{ONDERTITEL}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', width: 560, marginLeft: 56 }}>
            <div style={{ fontSize: 58, fontWeight: 800, textTransform: 'uppercase', lineHeight: 1.1 }}>{`Motorzaak in ${BEDRIJF.plaats}`}</div>
            <div style={{ fontSize: 30, marginTop: 22, color: '#A1A1AA', lineHeight: 1.35 }}>Onderhoud · reparatie · banden · winterstalling · occasions</div>
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: '#FF4A50', fontWeight: 700 }}>{`${BEDRIJF.straat}, ${BEDRIJF.plaats} · ${BEDRIJF.telefoon.label}`}</div>
      </div>
    ),
    size,
  );
}
