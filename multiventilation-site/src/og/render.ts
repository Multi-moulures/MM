// Gabarit d'image de partage (Open Graph) 1200 x 630, généré au build.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export const OG_VERSION = '1'; // changer pour forcer la régénération de toutes les images
const root = process.cwd();
const font = (p: string) => readFileSync(join(root, 'node_modules/@fontsource', p));
const fonts = [
  { name: 'Montserrat', data: font('montserrat/files/montserrat-latin-800-normal.woff'), weight: 800 as const, style: 'normal' as const },
  { name: 'Montserrat', data: font('montserrat/files/montserrat-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
  { name: 'Roboto Condensed', data: font('roboto-condensed/files/roboto-condensed-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
];
const C = { navy: '#004e94', navyDeep: '#003464', copper: '#b5612a', ink: '#2c2e35', mist: '#ebeff1', ice: '#e0ebf4', graphite: '#56585d' };

export function photoPath(slug: string) {
  const hi = join(root, 'public/img/og-src', `${slug}.png`);
  return existsSync(hi) ? hi : join(root, 'public/img', `${slug}.webp`);
}
async function dataUri(path: string) {
  const buf = await sharp(path).png().toBuffer();
  const m = await sharp(buf).metadata();
  return { uri: `data:image/png;base64,${buf.toString('base64')}`, w: m.width!, h: m.height! };
}

export type OgInput = { slug: string; name: string; points: string[]; lang: 'fr' | 'en' };
export function ogHash(i: OgInput) {
  const img = readFileSync(photoPath(i.slug));
  return createHash('sha1').update(OG_VERSION + JSON.stringify(i)).update(img).digest('hex').slice(0, 8);
}

const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}) => ({ type, props: { style, children, ...extra } });

export async function renderOg(i: OgInput): Promise<Buffer> {
  const fr = i.lang === 'fr';
  const photo = await dataUri(photoPath(i.slug));
  const logo = await dataUri(join(root, 'public/img/logo-mv.png'));
  // photo : contenue dans 620 x 470, à droite
  const s = Math.min(620 / photo.w, 440 / photo.h);
  const pw = Math.round(photo.w * s), ph = Math.round(photo.h * s);
  const size = i.name.length > 30 ? 44 : i.name.length > 20 ? 52 : 58;
  const tree = el('div', { width: 1200, height: 630, display: 'flex', flexDirection: 'column', fontFamily: 'Roboto Condensed', background: `linear-gradient(135deg, #f7f9fa 0%, ${C.mist} 55%, #dde4ea 100%)` }, [
    el('div', { display: 'flex', flex: 1, padding: '40px 60px 0 60px' }, [
      el('div', { display: 'flex', flexDirection: 'column', width: 440, paddingTop: 4 }, [
        el('img', { width: 236, height: Math.round(236 * logo.h / logo.w) }, undefined, { src: logo.uri }),
        el('div', { display: 'flex', fontFamily: 'Montserrat', fontWeight: 800, fontSize: size, lineHeight: 1.05, color: C.navy, marginTop: 40, letterSpacing: -0.5 }, i.name),
        el('div', { display: 'flex', width: 72, height: 6, background: C.copper, marginTop: 22, marginBottom: 26 }),
        el('div', { display: 'flex', flexDirection: 'column', gap: 12 }, i.points.slice(0, 3).map((p) =>
          el('div', { display: 'flex', alignItems: 'center', fontSize: 27, fontWeight: 500, color: C.ink }, [
            el('div', { display: 'flex', width: 12, height: 12, background: C.navy, marginRight: 14 }),
            el('div', { display: 'flex' }, p),
          ]))),
      ]),
      el('div', { display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 10 }, [
        el('img', { width: pw, height: ph }, undefined, { src: photo.uri }),
      ]),
    ]),
    el('div', { display: 'flex', height: 84, paddingBottom: 18, background: `linear-gradient(90deg, ${C.navyDeep} 0%, ${C.navy} 100%)`, alignItems: 'center', justifyContent: 'space-between', padding: '0 60px', color: '#fff' }, [
      el('div', { display: 'flex', fontSize: 25, fontWeight: 500 }, fr ? 'Ventilation de toiture sur mesure, fabriquée au Québec' : 'Custom roof ventilation, made in Quebec'),
      el('div', { display: 'flex', fontFamily: 'Montserrat', fontWeight: 700, fontSize: 26 }, '450 441-1226'),
    ]),
  ]);
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return sharp(png).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
