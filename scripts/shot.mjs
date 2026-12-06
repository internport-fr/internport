// Captures d'écran de contrôle avec Chrome sans interface (usage local).
// node scripts/shot.mjs <chemin> <largeur> <hauteur> <sortie.png>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [, , p = "/", w = "1440", h = "900", out = "shot.png"] = process.argv;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ip-shot-"));
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--user-data-dir=${profile}`, `--window-size=${w},${h}`, "--virtual-time-budget=12000", "--run-all-compositor-stages-before-draw", "--force-device-scale-factor=1", `--screenshot=${path.resolve(out)}`, `http://localhost:4321${p}`], { stdio: "ignore", timeout: 60000 });
fs.rmSync(profile, { recursive: true, force: true });
console.log(out);
