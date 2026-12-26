// Fonction Supabase « alerts » : envoie les emails des comptes alertes Stagavis.
//
//  POST { action: "confirm", token }  → envoie (une fois par 10 min max) le mail de confirmation.
//  POST { action: "digest" } + en-tête x-cron-secret → envoie les nouveautés :
//     - nouveaux témoignages publiés dans les pays de l'étudiant (tous s'il n'en a choisi aucun) ;
//     - nouvelles offres actives selon ses pays, régions et domaines (vide = pas de filtre) ;
//     puis supprime les photos en attente jamais validées depuis plus de 90 jours.
//  POST { action: "message", conversation } + en-tête x-cron-secret → prévient par e-mail le destinataire du dernier
//     message d'une conversation (messagerie, supabase/2026-12-18_messagerie.sql), sans le contenu du message, et
//     une seule fois tant qu'il n'a pas lu les messages précédents. Appelé par la base à chaque nouveau message.
//  L'appel quotidien vient de la base (pg_cron, voir supabase/2026-12-14_alertes_quotidiennes.sql) :
//  le secret x-cron-secret est vérifié par la fonction SQL alerts_cron_ok (coffre Vault), ou par CRON_SECRET s'il est défini.
//
// Secrets à définir dans Supabase > Edge Functions > Secrets (jamais dans le dépôt) :
//   RESEND_API_KEY  clé de l'API Resend (resend.com)
//   MAIL_FROM       facultatif, par défaut "Stagavis <alertes@stagavis.fr>" (domaine vérifié chez Resend)
//   SITE_URL        facultatif, par défaut "https://stagavis.fr"
// Tant que RESEND_API_KEY manque, la fonction répond sans rien envoyer.

const SB = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND = Deno.env.get("RESEND_API_KEY");
const FROM = Deno.env.get("MAIL_FROM") ?? "Stagavis <alertes@stagavis.fr>";
const CRON = Deno.env.get("CRON_SECRET");
const SITE = (Deno.env.get("SITE_URL") ?? "https://stagavis.fr").replace(/\/$/, "");
const KEEP_PENDING_DAYS = 90;

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-cron-secret", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const H = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };
const db = async (path: string, init: RequestInit = {}) => {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status} ${await r.text()}`);
  const t = await r.text(); // 201 ou 204 sans contenu (Prefer: return=minimal) : rien à lire
  return t ? JSON.parse(t) : null;
};

const norm = (s: string) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const slug = (s: string) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Plus de note dans les mails (décembre 2026) : la note n'est plus publiée sur le site.
const safeUrl = (u: unknown) => (/^https?:\/\/[^\s"'<>]+$/i.test(String(u ?? "").trim()) ? String(u).trim() : "");
// Même règle que reviewPath() dans public/assets/js/shared.mjs.
const reviewUrl = (x: any) => `${SITE}/avis/${slug(x.company)}-${slug(x.role || x.type || "stage").slice(0, 48).replace(/-$/, "")}-${String(x.id).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6)}`;
const ALL = "*";

const manage = (a: any) => (a && a.user_id ? `${SITE}/compte#alertes` : `${SITE}/alertes?t=${a && a.token ? a.token : a}`);
const stop = (a: any) => (a && a.user_id ? `${SITE}/compte#alertes` : `${SITE}/alertes?t=${a && a.token ? a.token : a}&stop=1`);

async function send(to: string, subject: string, html: string, token: any, unsub?: string) {
  if (!RESEND) return { skipped: true };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, headers: { "List-Unsubscribe": `<${unsub || stop(token)}>` } }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status} ${await r.text()}`);
  return r.json();
}

const shell = (title: string, inner: string, token: any, foot?: string) => `<!doctype html><html lang="fr"><body style="margin:0;background:#F6F5F1;font-family:Helvetica,Arial,sans-serif;color:#16181C">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 20px;font-weight:800;font-size:20px;letter-spacing:-.02em"><span style="display:inline-block;width:14px;height:14px;background:#FF5B22;border-radius:3px;margin-right:8px;vertical-align:-1px"></span>stagavis</p>
<div style="background:#fff;border-radius:14px;padding:24px;border:1px solid #E3E1DA">
<h1 style="margin:0 0 12px;font-size:22px;line-height:1.25">${title}</h1>${inner}</div>
<p style="font-size:12px;color:#565B63;line-height:1.5;margin:18px 4px 0">${foot || `Tu reçois ce mail parce que tu as activé des alertes sur Stagavis.<br>
<a href="${manage(token)}" style="color:#C23D0B">Modifier mes critères</a> · <a href="${stop(token)}" style="color:#C23D0B">Ne plus recevoir ces mails</a>`}</p>
</div></body></html>`;

const btn = (href: string, label: string) => `<p style="margin:20px 0 4px"><a href="${href}" style="display:inline-block;background:#FF5B22;color:#16181C;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:999px">${label}</a></p>`;

async function confirm(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token || "")) return json({ error: "lien invalide" }, 400);
  const [a] = await db(`alert_accounts?token=eq.${token}&select=email,first_name,confirmed_at,confirm_sent_at`);
  if (!a) return json({ error: "compte introuvable" }, 404);
  if (a.confirmed_at) return json({ ok: true, already: true });
  if (a.confirm_sent_at && Date.now() - Date.parse(a.confirm_sent_at) < 10 * 60e3) return json({ ok: true, throttled: true });
  const hi = a.first_name ? `Salut ${esc(a.first_name)},` : "Salut,";
  const res = await send(a.email, "Confirme ton compte Stagavis", shell("Encore un clic", `<p style="line-height:1.6;margin:0">${hi} confirme ton adresse pour recevoir les nouveaux témoignages et offres de stage dans les pays que tu as choisis.</p>${btn(`${SITE}/alertes?t=${token}&ok=1`, "Confirmer mon adresse")}<p style="font-size:13px;color:#565B63;margin:14px 0 0">Si ce n'est pas toi, ignore ce mail : sans confirmation, on ne t'écrira plus.</p>`, token), token);
  if ((res as any).skipped) return json({ ok: false, reason: "envoi non configuré" });
  await db(`alert_accounts?token=eq.${token}`, { method: "PATCH", body: JSON.stringify({ confirm_sent_at: new Date().toISOString() }) });
  return json({ ok: true });
}

async function digest() {
  if (!RESEND) return { ok: false, reason: "envoi non configuré" };
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const old = new Set((await db(`alert_announced?select=kind,item_id`) as any[]).map((r) => `${r.kind}:${r.item_id}`));
  const reviews = (await db(`experiences?status=eq.published&created_at=gte.${since}&select=id,company,role,city,country,type,rating,details,pay,duration,advice&order=created_at.desc`) as any[])
    // Avis de 3e et de 2de (details.pupil) : jamais annoncés aux étudiants, ils ont leur propre page.
    .filter((x) => !old.has(`review:${x.id}`) && !x.details?.pupil);
  const offers = (await db(`offers?active=eq.true&created_at=gte.${since}&select=id,title,company,city,country,zone,domain,url,posted_at&order=posted_at.desc.nullslast`) as any[]).filter((x) => !old.has(`offer:${x.id}`));
  if (!reviews.length && !offers.length) return { ok: true, sent: 0, reviews: 0, offers: 0 };

  const accounts = await db(`alert_accounts?confirmed_at=not.is.null&select=email,first_name,token,user_id,countries,zones,domains,want_reviews,want_offers`) as any[];
  // Prénom du profil (espace Stagavis) quand le compte d'alertes n'en a pas.
  const ids = accounts.map((a) => a.user_id).filter(Boolean);
  if (ids.length) {
    const names = new Map((await db(`profiles?id=in.(${ids.join(",")})&select=id,first_name`) as any[]).map((p) => [p.id, p.first_name]));
    for (const a of accounts) if (!a.first_name && names.get(a.user_id)) a.first_name = names.get(a.user_id);
  }
  let sent = 0; const errors: string[] = [];
  for (const a of accounts) {
    // Liste vide ou « * » = pas de filtre (même règle que matchOffer / matchReview dans public/assets/js/auth.mjs).
    const ok = (list: string[] | null, v: string) => { const L = (list || []).map(norm); return !L.length || L.includes(ALL) || L.includes(norm(v)); };
    const R = a.want_reviews ? reviews.filter((x) => ok(a.countries, x.country)) : [];
    const O = a.want_offers ? offers.filter((x) => ok(a.countries, x.country) && ok(a.zones, x.zone) && ok(a.domains, x.domain)) : [];
    if (!R.length && !O.length) continue;
    const hi = a.first_name ? `Salut ${esc(a.first_name)},` : "Salut,";
    let inner = `<p style="line-height:1.6;margin:0 0 8px">${hi} voici les nouveautés qui correspondent à tes critères.</p>`;
    if (R.length) inner += `<h2 style="font-size:16px;margin:22px 0 8px">${R.length > 1 ? `${R.length} nouveaux témoignages` : "Un nouveau témoignage"}</h2>` + R.slice(0, 10).map((x) => {
      return `<a href="${reviewUrl(x)}" style="display:block;text-decoration:none;color:#16181C;border:1px solid #E3E1DA;border-radius:12px;padding:14px 16px;margin:0 0 10px"><b style="font-size:15px">${esc(x.company)}</b><br><span style="color:#565B63;font-size:13px">${esc(x.role)} · ${esc([x.city, x.country].filter(Boolean).join(", "))}</span><br><span style="font-size:13px">${[x.pay, x.duration].filter(Boolean).map(esc).join(" · ")}</span>${x.advice ? `<br><span style="font-size:13px;color:#565B63;font-style:italic">« ${esc(String(x.advice).slice(0, 160))}${String(x.advice).length > 160 ? "…" : ""} »</span>` : ""}</a>`;
    }).join("");
    if (O.length) inner += `<h2 style="font-size:16px;margin:22px 0 8px">${O.length > 1 ? `${O.length} nouvelles offres de stage` : "Une nouvelle offre de stage"}</h2>` + O.slice(0, 10).map((o) => `<a href="${esc(safeUrl(o.url) || `${SITE}/offres`)}" style="display:block;text-decoration:none;color:#16181C;border-bottom:1px solid #E3E1DA;padding:10px 0"><b style="font-size:14px">${esc(o.title)}</b><br><span style="color:#565B63;font-size:13px">${esc([o.company, o.city, o.country].filter(Boolean).join(" · "))}</span></a>`).join("") + btn(`${SITE}/offres`, "Toutes les offres");
    const subject = R.length ? `${R.length > 1 ? `${R.length} nouveaux témoignages` : "Nouveau témoignage"} : ${R[0].company}${R.length > 1 ? " et d'autres" : ""}` : `${O.length > 1 ? `${O.length} nouvelles offres` : "Nouvelle offre"} de stage`;
    try {
      await send(a.email, subject, shell("Du nouveau sur Stagavis", inner + btn(`${SITE}/compte#nouveautes`, "Voir dans mon espace"), a), a);
      sent++;
      await db(`alert_accounts?token=eq.${a.token}`, { method: "PATCH", body: JSON.stringify({ ...(R.length ? { last_reviews_sent_at: new Date().toISOString() } : {}), ...(O.length ? { last_offers_sent_at: new Date().toISOString() } : {}) }) });
      await new Promise((r) => setTimeout(r, 600));
    } catch (e) { errors.push(String(e).slice(0, 200)); }
  }
  const rows = [...reviews.map((x) => ({ kind: "review", item_id: x.id })), ...offers.map((x) => ({ kind: "offer", item_id: x.id }))];
  if (rows.length) await db(`alert_announced`, { method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(rows) });
  return { ok: !errors.length, sent, reviews: reviews.length, offers: offers.length, errors };
}

// Ménage : photos en attente (jamais validées) de plus de KEEP_PENDING_DAYS jours.
// Ménage aussi les photos de profil des comptes supprimés : dossier profiles/<id>/ en attente dont le compte
// n'existe plus, et photos publiques avatars/ que plus aucun profil ni avis n'utilise (après un jour, pour ne pas
// gêner une validation en cours).
async function cleanup() {
  const cutoff = Date.now() - KEEP_PENDING_DAYS * 864e5;
  const list = async (bucket: string, prefix: string) => {
    const r = await fetch(`${SB}/storage/v1/object/list/${bucket}`, { method: "POST", headers: H, body: JSON.stringify({ prefix, limit: 1000, offset: 0 }) });
    return r.ok ? (await r.json() as any[]) : [];
  };
  const remove = async (bucket: string, paths: string[]) => {
    for (let i = 0; i < paths.length; i += 100) {
      await fetch(`${SB}/storage/v1/object/${bucket}`, { method: "DELETE", headers: H, body: JSON.stringify({ prefixes: paths.slice(i, i + 100) }) });
    }
  };
  const accounts = new Set((await db(`profiles?select=id`) as any[]).map((p) => p.id));
  const old: string[] = [];
  for (const top of ["pending", "profiles"]) {
    for (const dir of await list("photos-pending", `${top}/`)) {
      if (dir.id) continue; // fichier posé à la racine : ignoré
      const gone = top === "profiles" && !accounts.has(dir.name);
      for (const f of await list("photos-pending", `${top}/${dir.name}/`)) {
        if (f.id && (gone || Date.parse(f.created_at || f.updated_at || "") < cutoff)) old.push(`${top}/${dir.name}/${f.name}`);
      }
    }
  }
  await remove("photos-pending", old);
  const used = new Set<string>([
    ...(await db(`profiles?avatar=not.is.null&select=avatar`) as any[]).map((p) => p.avatar),
    ...(await db(`experiences?details->>avatar=not.is.null&select=avatar:details->>avatar`) as any[]).map((x) => x.avatar),
  ]);
  const dayAgo = Date.now() - 864e5;
  const orphans = (await list("photos", "avatars/"))
    .filter((f) => f.id && !used.has(`avatars/${f.name}`) && Date.parse(f.created_at || f.updated_at || "") < dayAgo)
    .map((f) => `avatars/${f.name}`);
  await remove("photos", orphans);
  return old.length + orphans.length;
}

// Messagerie : un e-mail au destinataire du dernier message, sans le message (il le lit dans son espace).
// Pas d'e-mail si la conversation est bloquée, ou s'il a déjà été prévenu et n'a rien lu depuis.
async function messageMail(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id || "")) return { error: "conversation invalide" };
  if (!RESEND) return { ok: false, reason: "envoi non configuré" };
  const [c] = await db(`conversations?id=eq.${id}&select=id,experience_id,reader_id,author_id,reader_name,reader_read_at,author_read_at,reader_notified_at,author_notified_at,blocked_by`);
  if (!c || c.blocked_by) return { ok: true, skipped: "fermée" };
  const [m] = await db(`messages?conversation_id=eq.${id}&select=sender_id,created_at&order=created_at.desc,id.desc&limit=1`);
  if (!m) return { ok: true, skipped: "vide" };
  const toAuthor = m.sender_id === c.reader_id;
  const to = toAuthor ? c.author_id : c.reader_id;
  const readAt = toAuthor ? c.author_read_at : c.reader_read_at;
  const notifiedAt = toAuthor ? c.author_notified_at : c.reader_notified_at;
  if (readAt && Date.parse(readAt) >= Date.parse(m.created_at)) return { ok: true, skipped: "déjà lu" };
  if (notifiedAt && (!readAt || Date.parse(notifiedAt) > Date.parse(readAt))) return { ok: true, skipped: "déjà prévenu" };
  const u = await fetch(`${SB}/auth/v1/admin/users/${to}`, { headers: H });
  if (!u.ok) return { ok: false, reason: `compte ${u.status}` };
  const email = (await u.json()).email;
  if (!email) return { ok: false, reason: "sans adresse" };
  const [x] = c.experience_id ? await db(`experiences?id=eq.${c.experience_id}&select=company,role,type,author_display`) : [];
  const [p] = await db(`profiles?id=eq.${to}&select=first_name`);
  const about = x ? `${x.role || x.type || "stage"} chez ${x.company}` : "un témoignage de stage";
  const from = toAuthor ? (c.reader_name || "Un étudiant") : (x && x.author_display ? x.author_display : "L'auteur du témoignage");
  const hi = p && p.first_name ? `Salut ${esc(p.first_name)},` : "Salut,";
  const what = toAuthor
    ? `${esc(from)} t'a écrit sur Stagavis à propos de ton témoignage <b>${esc(about)}</b>.`
    : `${esc(from)} t'a répondu sur Stagavis, à propos du témoignage <b>${esc(about)}</b>.`;
  const inner = `<p style="line-height:1.6;margin:0">${hi} ${what}</p>
<p style="line-height:1.6;margin:12px 0 0;color:#565B63;font-size:14px">Pour lire le message et répondre, ouvre ta messagerie. Ton adresse e-mail n'est jamais montrée à l'autre personne.</p>${btn(`${SITE}/compte?c=${c.id}#messages`, "Lire le message")}`;
  const foot = toAuthor
    ? `Tu reçois ce mail parce que tu acceptes les messages sur ton avis.<br><a href="${SITE}/compte#avis" style="color:#C23D0B">Ne plus recevoir de messages sur cet avis</a> · <a href="${SITE}/compte#messages" style="color:#C23D0B">Mes messages</a>`
    : `Tu reçois ce mail parce que tu as écrit à l'auteur d'un avis sur Stagavis.<br><a href="${SITE}/compte#messages" style="color:#C23D0B">Mes messages</a>`;
  const subject = toAuthor ? `${from} t'a écrit à propos de ton stage chez ${x ? x.company : "ton entreprise"}` : `${from} t'a répondu sur Stagavis`;
  await send(email, subject, shell(toAuthor ? "Un nouveau message" : "Tu as une réponse", inner, null, foot), null, `${SITE}/compte#messages`);
  await db(`conversations?id=eq.${c.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ [toAuthor ? "author_notified_at" : "reader_notified_at"]: new Date().toISOString() }) });
  return { ok: true, sent: 1 };
}

async function cronOk(secret: string | null) {
  if (!secret) return false;
  if (CRON && secret === CRON) return true;
  try { return (await db(`rpc/alerts_cron_ok`, { method: "POST", body: JSON.stringify({ p_secret: secret }) })) === true; } catch { return false; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST uniquement" }, 405);
  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "JSON attendu" }, 400); }
  try {
    if (body.action === "confirm") return await confirm(String(body.token || ""));
    if (body.action === "message") {
      if (!(await cronOk(req.headers.get("x-cron-secret")))) return json({ error: "non autorisé" }, 401);
      return json(await messageMail(String(body.conversation || "")));
    }
    if (body.action === "digest") {
      if (!(await cronOk(req.headers.get("x-cron-secret")))) return json({ error: "non autorisé" }, 401);
      const out: any = await digest();
      try { out.photos_deleted = await cleanup(); } catch (e) { out.cleanup_error = String(e).slice(0, 200); }
      return json(out);
    }
    return json({ error: "action inconnue" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "erreur serveur" }, 500);
  }
});
