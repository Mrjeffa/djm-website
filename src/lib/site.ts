// Gegevens van de zaak. Een onbekend gegeven (bv. postcode of e-mail) blijft een lege string:
// de site laat de bijbehorende regel, link of schema-eigenschap dan weg.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://motorapp-website.pages.dev').replace(/\/+$/, '');

type Nummer = { label: string; e164: string };

type Bedrijf = {
  naam: string;
  kort: string;
  straat: string;
  postcode: string;
  plaats: string;
  gemeente: string;
  provincie: string;
  land: string;
  telefoon: Nummer;
  /** Nummer voor WhatsApp; mag hetzelfde zijn als telefoon. */
  whatsapp: Nummer;
  email: string;
  mapsUrl: string;
  werkgebied: string[];
};

export const BEDRIJF: Bedrijf = {
  naam: 'MST Motor Service Tholen',
  kort: 'MST',
  straat: 'Voorstraat 26',
  postcode: '',
  plaats: 'Sint Philipsland',
  gemeente: 'Tholen',
  provincie: 'Zeeland',
  land: 'NL',
  telefoon: { label: '06-24182627', e164: '+31624182627' },
  whatsapp: { label: '06-24182627', e164: '+31624182627' },
  email: '',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Voorstraat+26+Sint+Philipsland',
  werkgebied: ['Sint Philipsland', 'Tholen', 'Zeeland'],
};

/** "1234 AB Plaats", of alleen de plaats als de postcode onbekend is. */
export const POSTCODE_PLAATS = [BEDRIJF.postcode, BEDRIJF.plaats].filter(Boolean).join(' ');

/** "Straat 1, 1234 AB Plaats" */
export const ADRES = `${BEDRIJF.straat}, ${POSTCODE_PLAATS}`;

const ZELFDE_NUMMER = BEDRIJF.whatsapp.e164 === BEDRIJF.telefoon.e164;

/** "06-… (ook WhatsApp)" of "0166-…, WhatsApp 06-…" */
export const TELEFOON_TEKST = ZELFDE_NUMMER
  ? `${BEDRIJF.telefoon.label} (ook WhatsApp)`
  : `${BEDRIJF.telefoon.label}, WhatsApp ${BEDRIJF.whatsapp.label}`;

/** "bel of app 06-…" of "bel 0166-… of stuur een WhatsApp naar 06-…" */
export function belOfApp(hoofdletter = false) {
  const t = ZELFDE_NUMMER
    ? `bel of app ${BEDRIJF.telefoon.label}`
    : `bel ${BEDRIJF.telefoon.label} of stuur een WhatsApp naar ${BEDRIJF.whatsapp.label}`;
  return hoofdletter ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

/** Hoe je de zaak bereikt: "e-mail of telefoon", of alleen telefoon als er geen e-mail is. */
export const BEREIKBAAR = [BEDRIJF.email, BEDRIJF.telefoon.label].filter(Boolean).join(' of ');

export function whatsappUrl(tekst?: string) {
  const base = `https://wa.me/${BEDRIJF.whatsapp.e164.replace('+', '')}`;
  return tekst ? `${base}?text=${encodeURIComponent(tekst)}` : base;
}

export const HOOFDMENU = [
  { href: '/occasions', label: 'Occasions' },
  { href: '/onderdelen', label: 'Onderdelen' },
  { href: '/werkplaats', label: 'Werkplaats' },
  { href: '/motor-verkopen', label: 'Motor verkopen' },
  { href: '/over-ons', label: 'Over ons' },
  { href: '/contact', label: 'Contact' },
] as const;

export const OG_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: `${BEDRIJF.naam}, motorzaak in ${BEDRIJF.plaats}` };
