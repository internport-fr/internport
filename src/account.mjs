// Page « Mon compte » (/compte) : connexion par code reçu par e-mail, nouveautés, alertes, avis et profil.
// Le contenu personnel est chargé dans le navigateur (public/assets/js/compte.mjs) ; la page générée n'en contient aucun.
import { esc } from "../public/assets/js/shared.mjs";
import { page, crumbs, crumbsLd } from "./lib/html.mjs";
import { PARTNERS_ON } from "./data/partners.mjs";

const chip = (name, value, label, extra = "") => `<label class="acc-chip"><input type="checkbox" name="${name}" value="${esc(value)}"${extra}><span>${esc(label)}</span></label>`;

export function accountPage(D) {
  const cr = [["/", "Accueil"], ["/compte", "Mon compte"]];
  const byCount = new Map();
  for (const c of D.countries || []) byCount.set(c.name, (c.items || []).length);
  for (const o of D.offers || []) if (o.country && !byCount.has(o.country)) byCount.set(o.country, 0);
  const countries = [...byCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr")).map(([n]) => n);
  const uniq = (k) => [...new Set((D.offers || []).map((o) => o[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const zones = uniq("zone");
  const domains = uniq("domain");

  const body = `
<section class="pagehead pagehead--tight acc-head"><div class="wrap">
  ${crumbs(cr)}
  <h1 class="h1" data-acc-title>Ton espace Stagavis</h1>
  <p class="lead" data-acc-lead>Tes messages, tes avis aimés, tes alertes et tes témoignages au même endroit.</p>
</div></section>
<section class="section section--flush"><div class="wrap acc" data-acc>
  <div class="acc-msg card" data-msg hidden role="status" tabindex="-1"></div>

  <div class="acc-login" data-login hidden>
    <div class="pass">
      <div class="pass__main">
        <ol class="pass__steps" aria-label="Étapes de connexion"><li><span>1</span>Ton e-mail</li><li><span>2</span>Le code reçu</li><li><span>3</span>C'est fait</li></ol>
        <form data-email-form novalidate>
          <h2 class="pass__h">Connexion ou création, <em>en 30 secondes</em></h2>
          <p class="acc-small">Pas de mot de passe : entre ton adresse, on t'envoie un code à 6 chiffres. Si tu n'as pas encore d'espace, il est créé à ce moment-là.</p>
          <label class="field pass__mail"><span>Adresse e-mail</span><input name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required placeholder="toi@exemple.fr"></label>
          <label class="acc-check acc-remember"><input type="checkbox" name="remember" checked><span><b>Rester connecté sur cet appareil</b><small>Même après avoir fermé le navigateur. Décoche sur un ordinateur partagé.</small></span></label>
          <label class="acc-consent"><input type="checkbox" name="consent" required><span>J'accepte que Stagavis conserve mon adresse et les informations de mon espace (alertes, avis aimés). Elle n'est jamais affichée ni partagée, et je peux supprimer mon compte quand je veux (<a href="/confidentialite#compte">confidentialité</a>).</span></label>
          <p class="err" data-err role="alert" hidden></p>
          <button class="btn btn--signal btn--block" type="submit">Recevoir mon code</button>
        </form>
        <form data-code-form novalidate hidden>
          <h2 class="pass__h">Regarde tes e-mails</h2>
          <p class="acc-small" data-code-to></p>
          <label class="field pass__code"><span>Code à 6 chiffres</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="••••••"></label>
          <p class="err" data-err role="alert" hidden></p>
          <button class="btn btn--signal btn--block" type="submit">Me connecter</button>
          <p class="acc-small acc-login__alt"><button class="linkbtn" type="button" data-resend>Renvoyer un code</button><button class="linkbtn" type="button" data-other>Changer d'adresse</button></p>
        </form>
      </div>
      <aside class="pass__stub grain" aria-label="Ce que tu retrouves dans ton espace">
        <p class="lbl">Dans ton espace</p>
        <dl class="pass__f">
          <div><dt>Messages</dt><dd>Écris aux auteurs d'avis sans montrer ton adresse, et réponds à ceux qui t'écrivent.</dd></div>
          <div><dt>Avis aimés</dt><dd>Les récits qui t'ont aidé, en un clic sur le cœur.</dd></div>
          <div><dt>Alertes</dt><dd>Pays, région, domaine : les nouvelles offres et les nouveaux témoignages.</dd></div>
          <div><dt>Tes avis</dt><dd>Leur publication, tes photos, ton prénom affiché ou non.</dd></div>
        </dl>
        <p class="pass__free mono">Gratuit · ${PARTNERS_ON ? "aucun cookie publicitaire" : "sans publicité"} · supprimable en un clic</p>
        <span class="pass__code-bar" aria-hidden="true"></span>
      </aside>
    </div>
  </div>

  <div class="acc-app" data-app hidden>
    <div class="acc-top">
      <div class="acc-id"><span class="acc-av" data-av aria-hidden="true"></span><div><p class="acc-hi" data-hi></p><p class="acc-mail" data-mail></p></div></div>
      <button class="linkbtn" type="button" data-logout>Se déconnecter</button>
    </div>
    <div class="acc-tabs" role="tablist" aria-label="Mon compte" data-tabs>
      <button class="chip chip--btn" role="tab" type="button" data-tab="nouveautes" aria-selected="true" aria-pressed="true">Nouveautés <b class="acc-badge" data-badge hidden></b></button>
      <button class="chip chip--btn" role="tab" type="button" data-tab="messages" aria-selected="false" aria-pressed="false">Messages <b class="acc-badge" data-mbadge hidden></b></button>
      <button class="chip chip--btn" role="tab" type="button" data-tab="alertes" aria-selected="false" aria-pressed="false">Mes alertes</button>
      <button class="chip chip--btn" role="tab" type="button" data-tab="avis" aria-selected="false" aria-pressed="false">Mes avis</button>
      <button class="chip chip--btn" role="tab" type="button" data-tab="likes" aria-selected="false" aria-pressed="false">Avis aimés</button>
      <button class="chip chip--btn" role="tab" type="button" data-tab="profil" aria-selected="false" aria-pressed="false">Mon profil</button>
    </div>

    <div class="acc-pane" role="tabpanel" data-pane="nouveautes"><p class="acc-empty">Chargement…</p></div>

    <div class="acc-pane" role="tabpanel" data-pane="messages" hidden><p class="acc-empty">Chargement…</p></div>

    <div class="acc-pane" role="tabpanel" data-pane="alertes" hidden>
      <form class="acc-prefs" data-prefs novalidate>
        <fieldset class="acc-set">
          <legend>Pays <small data-ccount></small></legend>
          <p class="acc-small">Laisse tout décoché pour tous les pays.</p>
          <div class="acc-chips">${countries.map((n) => chip("country", n, n)).join("")}</div>
        </fieldset>
        <fieldset class="acc-set">
          <legend>Régions des offres <small>facultatif</small></legend>
          <div class="acc-chips">${zones.map((z) => chip("zone", z, z)).join("")}</div>
        </fieldset>
        <fieldset class="acc-set">
          <legend>Domaines <small>facultatif</small></legend>
          <div class="acc-chips">${domains.map((d) => chip("domain", d, d)).join("")}</div>
        </fieldset>
        <fieldset class="acc-set">
          <legend>Ce que tu veux suivre</legend>
          <label class="acc-check"><input type="checkbox" name="want_offers" checked><span><b>Les nouvelles offres de stage</b><small>Celles qui correspondent à tes critères.</small></span></label>
          <label class="acc-check"><input type="checkbox" name="want_reviews" checked><span><b>Les nouveaux témoignages</b><small>Dans tes pays.</small></span></label>
          <p class="acc-small">Tu les retrouves dans « Nouveautés », et chaque matin par e-mail quand il y en a.</p>
        </fieldset>
        <p class="err" data-err role="alert" hidden></p>
        <button class="btn btn--signal" type="submit">Enregistrer mes alertes</button>
      </form>
    </div>

    <div class="acc-pane" role="tabpanel" data-pane="avis" hidden><p class="acc-empty">Chargement…</p></div>

    <div class="acc-pane" role="tabpanel" data-pane="likes" hidden><p class="acc-empty">Chargement…</p></div>

    <div class="acc-pane" role="tabpanel" data-pane="profil" hidden>
      <div class="card acc-card">
        <h2 class="h3">Photo de profil</h2>
        <p class="acc-small">Affichée à côté de ton prénom sur tes avis signés, après validation par l'équipe.</p>
        <div class="acc-avrow"><span class="acc-av acc-av--l" data-av-big aria-hidden="true"></span><div class="acc-avbtns"><label class="btn btn--ghost btn--s"><input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" data-avatar hidden>Choisir une photo</label><button class="linkbtn" type="button" data-avatar-rm hidden>Retirer</button><p class="acc-small" data-av-note></p></div></div>
      </div>
      <form class="card acc-card" data-profile novalidate>
        <h2 class="h3">Ce qui s'affiche sur tes avis</h2>
        <label class="field"><span>Prénom <small>(jamais ton nom de famille)</small></span><input name="first_name" autocomplete="given-name" maxlength="40" placeholder="Léa"></label>
        <label class="field"><span>Profil LinkedIn <small>(facultatif, montré seulement sur les avis signés de ton prénom où tu l'as accepté)</small></span><input name="linkedin" inputmode="url" maxlength="200" placeholder="linkedin.com/in/ton-profil"></label>
        <p class="acc-small">Le changement apparaît sur tes avis signés à la prochaine mise à jour du site (chaque nuit).</p>
        <p class="err" data-err role="alert" hidden></p>
        <button class="btn btn--ink" type="submit">Enregistrer</button>
      </form>
      <form class="card acc-card" data-email-change novalidate>
        <h2 class="h3">Adresse e-mail</h2>
        <p class="acc-small">Elle sert à te connecter et à recevoir tes alertes. Elle n'apparaît jamais sur le site.</p>
        <label class="field"><span>Nouvelle adresse</span><input name="email" type="email" autocomplete="email" maxlength="254" placeholder="nouvelle@exemple.fr"></label>
        <p class="err" data-err role="alert" hidden></p>
        <button class="btn btn--ghost" type="submit">Changer d'adresse</button>
      </form>
      <div class="card acc-card acc-card--danger">
        <h2 class="h3">Supprimer mon compte</h2>
        <p class="acc-small">Ton adresse, ton profil, tes alertes et tes conversations sont effacés tout de suite. Tes avis publiés restent en ligne, sans ton prénom ni ta photo. Pour retirer un avis, <a href="/contact">écris-nous</a>.</p>
        <button class="btn btn--ghost btn--s" type="button" data-delete>Supprimer mon compte</button>
      </div>
    </div>
  </div>
</div></section>`;

  return {
    path: "/compte",
    noindex: true,
    html: page({
      path: "/compte",
      title: "Mon compte | Stagavis",
      description: "Ton espace Stagavis : alertes stage par pays, région et domaine, suivi de tes avis et de tes photos.",
      body,
      jsonld: [crumbsLd(cr)],
      noindex: true,
      close: false,
      scripts: ["/assets/js/compte.mjs"],
      bodyClass: "is-account",
    }),
  };
}

