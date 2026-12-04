// Fiches PDF téléchargeables (public/docs/fiches/fiche-<nom>.pdf), découpées du cartable du 16 novembre 2026
// et du catalogue Multi-Ventilation du 30 novembre 2026 (cap, closoir, larmier, volets). Code postal corrigé (J3V 6E1).
import { statSync } from 'node:fs';
import type { Lang } from './site';

export const pdfInfo = (name: string) => {
  const url = `/docs/fiches/fiche-${name}.pdf`;
  let kb = 0;
  try { kb = Math.round(statSync(`public${url}`).size / 1024); } catch { return null; }
  return { url, kb };
};

// Page « moulures sur mesure » du cartable qui montre les profils de chaque famille (la faîtière est sur multiventilation.ca).
const page: Record<string, string> = {
  depart: 'moulures-depart', egouttement: 'moulures-egouttement-aretier-solin-de-mur', aretier: 'moulures-egouttement-aretier-solin-de-mur', 'solin-de-mur': 'moulures-egouttement-aretier-solin-de-mur',
  fascia: 'moulures-fascia', noue: 'moulures-noue-cheminee-deflecteur', 'solin-de-cheminee': 'moulures-noue-cheminee-deflecteur', 'deflecteur-a-neige': 'moulures-noue-cheminee-deflecteur',
  cap: 'moulures-cap-finition', finition: 'moulures-cap-finition', 'closoir-metallique': 'moulures-closoir-jtrim-transition-base', 'j-trim': 'moulures-closoir-jtrim-transition-base',
  transition: 'moulures-closoir-jtrim-transition-base', base: 'moulures-closoir-jtrim-transition-base', 'coin-exterieur': 'moulures-coins-union-allege', 'coin-interieur': 'moulures-coins-union-allege',
  union: 'moulures-coins-union-allege', allege: 'moulures-coins-union-allege', panneau: 'moulures-panneau-cadrage-agrafe-omega', cadrage: 'moulures-panneau-cadrage-agrafe-omega',
  'bande-d-agrafe': 'moulures-panneau-cadrage-agrafe-omega', 'profile-omega': 'moulures-panneau-cadrage-agrafe-omega', 'barre-en-l': 'moulures-barres-l-u-z', 'barre-en-u': 'moulures-barres-l-u-z', 'barre-en-z': 'moulures-barres-l-u-z',
};

export const familyPdfs = (slug: string, lang: Lang) => {
  const fr = lang === 'fr';
  const out: { label: string; url: string; kb: number }[] = [];
  if (slug === 'closoir-metallique') { const p = pdfInfo('closoir-metallique'); if (p) out.push({ label: fr ? 'Fiche technique du closoir métallique' : 'Metal closure spec sheet', ...p }); }
  const p = page[slug] && pdfInfo(page[slug]);
  if (p) out.push({ label: fr ? 'Fiche des profils de référence' : 'Reference profiles sheet', ...p });
  return out;
};
