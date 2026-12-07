import type { Lang } from '../i18n';
type P = { slug: string; specs: [string, string][]; ogPoints?: string[] };
// Trois arguments courts tirés des données du produit (remplaçables par p.ogPoints).
export function ogPoints(p: P, lang: Lang): string[] {
  if (p.ogPoints?.length) return p.ogPoints;
  const fr = lang === 'fr';
  const mat = p.specs.find(([k]) => /^(Matériel|Material)$/.test(k))?.[1];
  const m = mat ? mat.split(/,| ou | or /)[0].trim() : fr ? 'Acier canadien prépeint' : 'Prepainted Canadian steel';
  return [fr ? 'Fabriqué sur mesure' : 'Custom made', m, fr ? 'Prêt en 5 jours ouvrables' : 'Ready in 5 business days'];
}
