import type { APIRoute } from 'astro';
import { getProducts, type Lang } from '../../../i18n';
import { renderOg } from '../../../og/render';
import { ogPoints } from '../../../og/points';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function getStaticPaths() {
  return (['fr', 'en'] as Lang[]).flatMap((lang) => getProducts(lang).filter((p) => existsSync(join(process.cwd(), 'public/img/og-src', `${p.slug}.png`))).map((p) => ({ params: { lang, slug: p.slug }, props: { p, lang } })));
}
export const GET: APIRoute = async ({ props }) => {
  const { p, lang } = props as { p: any; lang: Lang };
  const jpg = await renderOg({ slug: p.slug, name: p.name, points: ogPoints(p, lang), lang });
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
};
