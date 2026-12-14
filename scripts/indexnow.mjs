// Signale les pages du site à Bing (et aux autres moteurs IndexNow) après une mise en ligne.
// Bing alimente la recherche de ChatGPT et de Copilot : une page connue de Bing peut y être citée plus vite.
// La clé n'est pas un secret : elle est publiée à la racine du site (public/4946cb107de98cb8b95f5682b8e40546.txt).
const SITE = (process.env.SITE_URL || "https://stagavis.fr").replace(/\/$/, "");
const KEY = "4946cb107de98cb8b95f5682b8e40546";
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u.startsWith(SITE));
if (!urls.length) throw new Error("Sitemap vide ou introuvable");
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(0, 10000) }),
});
console.log(`IndexNow : ${urls.length} adresses envoyées, réponse ${r.status}`);
if (r.status >= 400 && r.status !== 429) process.exit(1);
