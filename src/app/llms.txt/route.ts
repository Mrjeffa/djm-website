import { getMotors, formatKm, formatPrijs, motorPad } from '@/lib/motors';
import { getInstellingen } from '@/lib/getInstellingen';
import { euro, formatOpeningsTijden, tarief } from '@/lib/instellingen';
import { getPosts } from '@/lib/blog';
import { getPaginas, paginaPad } from '@/lib/paginas';
import { platteTekst } from '@/lib/tekst';
import { ADRES, BEDRIJF, SITE_URL, TELEFOON_TEKST } from '@/lib/site';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET() {
  const [motoren, inst, posts, paginas] = await Promise.all([getMotors(), getInstellingen(), getPosts(), getPaginas()]);
  const regel = (t: string) => platteTekst(t).replace(/[\r\n]+/g, ' ');
  const u = (p: string) => `${SITE_URL}${p}`;
  const tijden = formatOpeningsTijden(inst).map(t => `${t.label}: ${t.waarde}`).join('; ');
  const tarieven = ([
    ['Winterstalling 6 maanden', tarief(inst, 'winterstalling_6mnd')],
    ['Winterstalling extra maand', tarief(inst, 'winterstalling_extra_mnd')],
    ['Aankoopkeuring', tarief(inst, 'aankoopkeuring_basis')],
    ['Seizoensklaar maken', tarief(inst, 'seizoensklaarmaak')],
  ] as [string, number | null][]).filter(([, p]) => p).map(([n, p]) => `- ${n}: ${euro(p!)}`);

  const body = `# ${BEDRIJF.naam}

> Motorzaak in ${BEDRIJF.plaats} (gemeente ${BEDRIJF.gemeente}, ${BEDRIJF.provincie}) voor onderhoud en reparatie van motoren, banden, winterstalling, occasions en inkoop van motoren.

## Belangrijkste feiten

- Naam: ${BEDRIJF.naam} (${BEDRIJF.kort})
- Adres: ${ADRES}, Nederland
- Telefoon: ${TELEFOON_TEKST}${BEDRIJF.email ? `; e-mail: ${BEDRIJF.email}` : ''}
- Openingstijden: ${tijden}. Overige tijden op afspraak.
- Werkgebied: ${BEDRIJF.werkgebied.join(', ')}
- Proefrit: gratis, met een geldig A- of A2-rijbewijs en eigen helm

## Occasions

- [Alle occasions](${u('/occasions')}): actuele voorraad gebruikte motoren met prijs, bouwjaar en kilometerstand (${motoren.length} op voorraad op ${new Date().toLocaleDateString('nl-NL')}).
${motoren.slice(0, 30).map(m => `- [${m.naam} (${m.bouwjaar})](${u(motorPad(m))}): ${formatKm(m.km, m.kmEenheid)}, ${formatPrijs(m.prijs)}${m.status === 'gereserveerd' ? ', gereserveerd' : ''}.\n`).join('')}- [Proefrit aanvragen](${u('/proefrit')}): gratis proefrit plannen met een occasion.

## Diensten

- [Werkplaats](${u('/werkplaats')}): onderhoud en reparatie, kleine en grote beurt, banden.
- [Winterstalling](${u('/winterstalling')}): stalling voor 6 maanden, te combineren met poetsen of onderhoud.
- [Motor verkopen](${u('/motor-verkopen')}): inkoop van motoren van alle merken met vrijblijvende taxatie.
- [Onderdelen en accessoires](${u('/onderdelen')}): onderdelen en accessoires op voorraad.
${paginas.filter(p => p.sjabloon === 'dienst').map(p => `- [${regel(p.titel)}](${u(paginaPad(p))}): ${regel(p.intro)}${p.prijs ? ` Prijs: ${regel(p.prijs)}.` : ''}`).join('\n')}

## Tarieven

${tarieven.join('\n') || '- Op aanvraag'}

## Informatie

- [Over ons](${u('/over-ons')}): wat de zaak doet en hoe je een afspraak maakt.
- [Veelgestelde vragen](${u('/veelgestelde-vragen')}): kopen, verkopen, werkplaats, stalling en openingstijden.
- [Contact en route](${u('/contact')}): adres, telefoon, WhatsApp en openingstijden.
${paginas.filter(p => p.sjabloon === 'info').map(p => `- [${regel(p.titel)}](${u(paginaPad(p))}): ${regel(p.intro)}`).join('\n')}
${posts.map(p => `- [${regel(p.titel)}](${u(`/blog/${p.slug}`)}): ${regel(p.beschrijving)}`).join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
