// Dictée du navigateur (Web Speech API) : aucun serveur, aucune clé. Absente de Firefox et de certaines applis.
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const supported = !!SR;
const ERR = { "not-allowed": "denied", "service-not-allowed": "service", "language-not-supported": "service", "audio-capture": "nomic", network: "service" };
const SILENCE = 4000; // réponse longue : on coupe après 4 s sans un mot
/** Écoute une réponse. onText(texte, estDéfinitif) au fil de l'eau, onEnd(texte, erreur) une seule fois. */
export function listen({ long, onText, onEnd }) {
  const r = new SR();
  let text = "", error = "", over = false, timer = 0;
  const end = () => { if (over) return; over = true; clearTimeout(timer); onEnd(text.trim(), text ? "" : error); };
  r.lang = "fr-FR"; r.interimResults = true; r.maxAlternatives = 1;
  // Chrome sur Android répète les mots en écoute continue : on s'arrête à la première pause, et un nouvel appui ajoute la suite.
  r.continuous = !!long && !/Android/i.test(navigator.userAgent);
  r.onresult = (e) => {
    if (over) return;
    const parts = [...e.results];
    text = parts.map((x) => x[0].transcript.trim()).filter(Boolean).join(" ");
    clearTimeout(timer); if (r.continuous) timer = setTimeout(() => r.stop(), SILENCE);
    onText(text, parts.every((x) => x.isFinal));
  };
  r.onerror = (e) => { error = ERR[e.error] || (e.error === "no-speech" || e.error === "aborted" ? "" : "other"); };
  r.onend = end;
  // Jamais de rappel pendant l'appel à listen() : celui qui appelle n'a pas encore la main.
  try { r.start(); } catch { error = "denied"; setTimeout(end, 0); }
  return { stop: () => r.stop(), abort: () => { over = true; clearTimeout(timer); try { r.abort(); } catch {} } };
}
