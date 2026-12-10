import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileContactBar from '@/components/MobileContactBar';
import JsonLd from '@/components/JsonLd';
import { getInstellingen } from '@/lib/getInstellingen';
import { getCms } from '@/lib/cms';
import { getPaginas, paginaPad } from '@/lib/paginas';
import { CONTENT_FALLBACK } from '@/lib/instellingen';
import { vandaagStatus } from '@/lib/instellingen';
import { businessNodes, graph } from '@/lib/schema';
import { BEDRIJF, SITE_URL } from '@/lib/site';

// Cloudflare Pages (next-on-pages) requires every dynamic route, including /_not-found, to run on the edge.
export const runtime = 'edge';
// Stock, prices and opening hours come from Supabase; next-on-pages has no ISR, so render per request.
export const dynamic = 'force-dynamic';

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-barlow', display: 'swap' });
const barlowCondensed = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-barlow-condensed', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BEDRIJF.naam} | Motoronderhoud, reparatie en occasions`,
    template: `%s | ${BEDRIJF.naam}`,
  },
  description: `Motorzaak in ${BEDRIJF.plaats} (gemeente ${BEDRIJF.gemeente}, ${BEDRIJF.provincie}). Onderhoud en reparatie, banden, winterstalling, occasions en je motor verkopen.`,
  applicationName: BEDRIJF.naam,
  formatDetection: { telephone: false },
  openGraph: { type: 'website', locale: 'nl_NL', siteName: BEDRIJF.naam },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0B0B0C' };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [instellingen, cms, paginas] = await Promise.all([getInstellingen(), getCms(), getPaginas()]);
  const menu = paginas.filter(p => p.inMenu).map(p => ({ href: paginaPad(p), label: p.titel, sjabloon: p.sjabloon }));

  return (
    <html lang="nl" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
          Naar de inhoud
        </a>
        <JsonLd data={graph(businessNodes(instellingen))} />
        <Header status={vandaagStatus(instellingen)} melding={instellingen.opmerking || undefined} />
        <main id="inhoud" className="flex-1">{children}</main>
        <Footer instellingen={instellingen} tagline={cms.tekst('algemeen.footer.tagline', CONTENT_FALLBACK.footer_tagline)} paginas={menu} />
        <MobileContactBar />
      </body>
    </html>
  );
}
