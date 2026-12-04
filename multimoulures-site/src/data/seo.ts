// Description de 155 caractères au plus, coupée sur une fin de phrase si possible, sans « … ».
export const clip = (s: string, n = 155) => {
  s = s.replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const parts = s.match(/[^.!?]+[.!?]+/g) ?? [s];
  let out = '';
  for (const x of parts) { if ((out + x).trim().length > n) break; out += x; }
  if (out.trim().length >= 70) return out.trim();
  const cut = s.slice(0, n - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' '))).replace(/[,;:\s]+$/, '') + '.';
};
// Titre de 70 caractères au plus : on retire la seconde partie si le tout dépasse.
export const fitTitle = (main: string, extra: string, brand = ' | Multi-Moulures') =>
  (main + extra + brand).length <= 70 ? main + extra + brand : main + brand;
