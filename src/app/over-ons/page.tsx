import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { getInstellingen } from '@/lib/getInstellingen';
import { CONTENT_FALLBACK, formatOpeningsTijden } from '@/lib/instellingen';
import { afbeeldingSrc, afbeeldingSrcSet, getCms } from '@/lib/cms';
import { Tekst } from '@/components/Markdown';
import { ADRES, BEDRIJF, OG_IMAGE, TELEFOON_TEKST, belOfApp } from '@/lib/site';
import { ORG_ID, breadcrumb, graph, webPage } from '@/lib/schema';
import PageHeader from '@/components/PageHeader';
import JsonLd from '@/components/JsonLd';

const TITEL = `Over ${BEDRIJF.naam}`;
const DESCRIPTION = `${BEDRIJF.naam} is een motorzaak aan de ${BEDRIJF.straat} in ${BEDRIJF.plaats}: onderhoud en reparatie, banden, winterstalling, occasions en inkoop van motoren.`;

export async function generateMetadata(): Promise<Metadata> {
  const { title, description } = (await getCms()).seo('overons', `Over ons: motorzaak in ${BEDRIJF.plaats}`, DESCRIPTION);
  return {
    title,
    description,
    alternates: { canonical: '/over-ons' },
    openGraph: { title: TITEL, description, url: '/over-ons', images: [OG_IMAGE] },
  };
}

export default async function OverOnsPage() {
  const [inst, cms] = await Promise.all([getInstellingen(), getCms()]);
  const foto = cms.afbeelding('overons.foto', null, { optioneel: true });
  const tijden = formatOpeningsTijden(inst).filter(t => !t.gesloten).map(t => `${t.label} ${t.waarde}`).join(', ');

  const feiten: [string, string][] = [
    ['Bedrijfsnaam', BEDRIJF.naam],
    ['Adres', `${ADRES} (gemeente ${BEDRIJF.gemeente}, ${BEDRIJF.provincie})`],
    ['Diensten', 'Onderhoud en reparatie, banden, winterstalling, occasions en inkoop van motoren'],
    ...(tijden ? [['Openingstijden', `${tijden}. Overige tijden op afspraak`] as [string, string]] : []),
    ['Telefoon', TELEFOON_TEKST],
    ...(BEDRIJF.email ? [['E-mail', BEDRIJF.email] as [string, string]] : []),
  ];

  return (
    <>
      <JsonLd data={graph(
        webPage('/over-ons', TITEL, DESCRIPTION, 'AboutPage', { mainEntity: { '@id': ORG_ID } }),
        breadcrumb([{ name: 'Over ons', path: '/over-ons' }]),
      )} />

      <PageHeader crumbs={[{ name: 'Over ons', path: '/over-ons' }]} eyebrow="Over ons"
        title={cms.tekst('overons.titel', `Motorzaak in ${BEDRIJF.plaats}`)}
        intro={<Tekst waarde={cms.tekst('overons.intro', CONTENT_FALLBACK.over_ons_intro)} />} />

      <section className="py-16 lg:py-20">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <article className="prose-site lg:col-span-7">
            {foto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={afbeeldingSrc(foto, 1100)} srcSet={afbeeldingSrcSet(foto, [640, 900, 1300])} sizes="(min-width: 1024px) 55vw, 100vw"
                alt={foto.alt} width={foto.breedte || 1100} height={foto.hoogte || 825} className="!mt-0 mb-10 w-full object-cover" />
            )}
            {/* De sleutels (overons.eigenaren/historie/motto) zijn het contract met de app; alleen de terugvalteksten zijn neutraal. */}
            <h2 className="!mt-0">{cms.tekst('overons.eigenaren.titel', 'Wat we doen')}</h2>
            <Tekst waarde={cms.tekst('overons.eigenaren.tekst', `Bij ${BEDRIJF.naam} kun je terecht voor onderhoud en reparatie van je motor, van een kleine of grote beurt tot nieuwe banden. Een motor heeft geen APK, dus regelmatig onderhoud is extra belangrijk. In de winter stal je je motor bij ons. Daarnaast verkopen we occasions en kopen we motoren in.`)} />
            <h2>{cms.tekst('overons.historie.titel', 'Zo werkt het')}</h2>
            <Tekst waarde={cms.tekst('overons.historie.tekst', 'Een werkplaatsafspraak, een proefrit, winterstalling of een taxatie van je motor vraag je aan via deze website. We bellen je terug om een moment af te spreken. Ben je klant, dan houd je in de app het onderhoud van je motor bij en plan je daar zelf een afspraak.')} />
            <h2>{cms.tekst('overons.motto.titel', 'Langskomen')}</h2>
            <Tekst waarde={cms.tekst('overons.motto.tekst', `Je vindt ${BEDRIJF.naam} aan de ${ADRES}, in de gemeente ${BEDRIJF.gemeente}. Kom langs tijdens de openingstijden, of ${belOfApp()} als je eerst iets wilt vragen.`)} />
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/werkplaats" className="btn btn-primary">Naar de werkplaats <ArrowRight size={18} aria-hidden /></Link>
              <Link href="/contact" className="btn btn-outline">Neem contact op</Link>
            </div>
          </article>

          <aside className="lg:col-span-5" aria-labelledby="feiten-titel">
            <div className="border border-line">
              <h2 id="feiten-titel" className="border-b border-line bg-surface-2 px-6 py-4 text-2xl">{BEDRIJF.naam} in het kort</h2>
              <table className="w-full border-collapse text-left text-[15px]">
                <tbody>
                  {feiten.map(([k, v]) => (
                    <tr key={k} className="border-b border-line last:border-0">
                      <th scope="row" className="w-2/5 px-6 py-3.5 align-top font-semibold">{k}</th>
                      <td className="py-3.5 pr-6 text-muted">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
