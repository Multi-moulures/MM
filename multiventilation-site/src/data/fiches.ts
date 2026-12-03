// Fiches techniques découpées du catalogue (public/docs/fiches/fiche-<slug>.pdf), révision 2026-11-30.
import { statSync } from 'node:fs';
export const ficheSlugs = ['airm100-base-ajustable', 'airm100-base-feine', 'airm300-base-ajustable', 'airm300-base-feine', 'airm300-base-pignon', 'airm300-base-plate', 'boite-a-clapets-multiples', 'cmm-4', 'col-de-cygne', 'dome-480', 'faitiere-ventilee', 'louvre', 'soffite-ventilation-cachee', 'soffite-mural-anti-rafale', 'soffite-ventile-embosse', 'soffite-ventile-oblong', 'soffite-ventile-oblong-50', 'sortie-murale-de-ventilation', 'sortie-murale-commerciale', 'ventilateur-2422', 'vr-rectangulaire', 'vr-triangulaire', 'persiennes-architecturales'];
export const ficheOf = (slug: string) => {
  if (!ficheSlugs.includes(slug)) return null;
  const url = `/docs/fiches/fiche-${slug}.pdf`;
  let kb = 0;
  try { kb = Math.round(statSync(`public${url}`).size / 1024); } catch {}
  return { url, kb };
};
