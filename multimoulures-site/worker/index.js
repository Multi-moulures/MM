// Worker de multimoulures.com : redirections 301 (anciennes adresses), formulaires, puis fichiers statiques.
import { EmailMessage } from 'cloudflare:email';
import { redirects, gone } from './redirects.js';

const APEX = 'multimoulures.com';
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (v, n = 200) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);
const b64 = (bytes) => { let s = ''; const a = new Uint8Array(bytes); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const b64text = (t) => b64(new TextEncoder().encode(t));
const enc = (s) => '=?UTF-8?B?' + b64text(s) + '?=';
const wrap = (s) => s.replace(/.{76}/g, '$&\r\n');

const FORMS = {
  prix: { titre: 'Demande de prix', champs: [['name', 'Nom et entreprise'], ['phone', 'Téléphone'], ['email', 'Courriel'], ['details', 'Couleur, calibre, quantités, date requise'], ['fulfil', 'Récupération']] },
  compte: { titre: 'Ouverture de compte entrepreneur', champs: [['company', 'Entreprise'], ['name', 'Nom'], ['phone', 'Téléphone'], ['email', 'Courriel'], ['type', 'Type'], ['location', 'Ville et province'], ['volume', 'Achats annuels'], ['message', 'Message']] },
  distributeur: { titre: 'Demande distributeur', champs: [['company', 'Entreprise'], ['name', 'Nom'], ['phone', 'Téléphone'], ['email', 'Courriel'], ['type', 'Type'], ['location', 'Ville et province'], ['volume', 'Achats annuels'], ['message', 'Message']] },
};
const MAX = 10 * 1024 * 1024;

async function form(request, env) {
  let d;
  try { d = await request.formData(); } catch { return json({ error: 'Requête invalide' }, 400); }
  if (d.get('site_web')) return json({ ok: true }); // pot de miel : robot
  const kind = FORMS[d.get('formulaire')] ? d.get('formulaire') : 'prix';
  const F = FORMS[kind];
  if (!clean(d.get('name')) || !clean(d.get('phone'), 40)) return json({ error: 'Champs obligatoires manquants' }, 422);
  const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(clean(d.get('email'))) ? clean(d.get('email')) : '';
  const files = d.getAll('file').filter((f) => f && typeof f === 'object' && f.size > 0);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX) return json({ error: 'Fichiers trop lourds' }, 413);
  const lines = [`${F.titre} reçue sur multimoulures.com (${d.get('lang') === 'en' ? 'anglais' : 'français'}).`, ''];
  for (const [k, label] of F.champs) {
    const v = k === 'details' || k === 'message' ? String(d.get(k) ?? '').slice(0, 5000) : clean(d.get(k));
    lines.push(`${label} : ${v}`);
  }
  if (files.length) lines.push('', `Pièces jointes : ${files.map((f) => f.name).join(', ')}`);
  lines.push('', `Page : ${clean(d.get('page'), 300)}`, `Reçue le : ${new Date().toLocaleString('fr-CA', { timeZone: 'America/Toronto' })}`);
  const qui = clean(d.get('company')) || clean(d.get('name'));
  const subject = `${F.titre} : ${qui}${clean(d.get('location')) ? ', ' + clean(d.get('location')) : ''}`;

  const from = env.MAIL_FROM, to = env.MAIL_TO;
  const bnd = 'mm-' + crypto.randomUUID();
  const parts = [
    `From: ${enc('Site Multi-Moulures')} <${from}>`, `To: <${to}>`, `Subject: ${enc(subject)}`,
    email ? `Reply-To: <${email}>` : null, `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${APEX}>`, 'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${bnd}"`, '',
    `--${bnd}`, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', wrap(b64text(lines.join('\n'))),
  ].filter((l) => l !== null);
  for (const f of files) {
    const name = f.name.replace(/["\r\n]/g, '_').slice(0, 120) || 'fichier';
    parts.push(`--${bnd}`, `Content-Type: ${f.type || 'application/octet-stream'}; name="${enc(name)}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${enc(name)}"`, '', wrap(b64(await f.arrayBuffer())));
  }
  parts.push(`--${bnd}--`, '');
  try { await env.MAIL.send(new EmailMessage(from, to, parts.join('\r\n'))); }
  catch (e) { console.error('Courriel non envoyé', e); return json({ error: 'Envoi impossible' }, 502); }
  return json({ ok: true });
}

async function handle(request, env) {
    const url = new URL(request.url);
    const local = env.LOCAL === '1' || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    // www et http vers https://multimoulures.com
    if (!local && (url.hostname === 'www.' + APEX || (url.hostname === APEX && url.protocol === 'http:'))) {
      return Response.redirect(`https://${APEX}${url.pathname}${url.search}`, 301);
    }
    if (url.pathname === '/api/formulaire') {
      if (request.method !== 'POST') return json({ error: 'Méthode non permise' }, 405);
      return form(request, env);
    }
    // Anciennes adresses du site WordPress
    const p = decodeURIComponent(url.pathname).replace(/\/?$/, '/');
    const to = redirects[p];
    if (to) return Response.redirect(to.startsWith('http') ? to : url.origin + to, 301);
    if (gone.has(p) || /^\/(wp-content|wp-includes|wp-json|author|feed|comments)\//.test(p) || p === '/feed/' ) return new Response('Cette page n’existe plus. This page no longer exists.', { status: 410, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    return env.ASSETS.fetch(request);
}

export default {
  async fetch(request, env) {
    const res = await handle(request, env);
    // Adresse de test : jamais indexée par les moteurs de recherche
    if (new URL(request.url).hostname.endsWith('.workers.dev')) {
      const r = new Response(res.body, res);
      r.headers.set('X-Robots-Tag', 'noindex, nofollow');
      return r;
    }
    return res;
  },
};
