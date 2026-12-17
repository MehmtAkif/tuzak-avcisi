// Eklentiyi ve demo sayfasını derler: node araclar/derle.mjs [--izle]
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const hedef = path.join(kok, "dist", "eklenti");
fs.rmSync(hedef, { recursive: true, force: true });
fs.mkdirSync(hedef, { recursive: true });

const ortak = { bundle: true, target: "chrome116", legalComments: "none", logLevel: "info", minify: true, sourcemap: false };
await esbuild.build({ ...ortak, entryPoints: { icerik: "src/eklenti/icerik.js" }, outdir: hedef, format: "iife", absWorkingDir: kok });
await esbuild.build({ ...ortak, entryPoints: { arkaplan: "src/eklenti/arkaplan.js", panel: "src/eklenti/panel.js", ayarlar: "src/eklenti/ayarlar.js" }, outdir: hedef, format: "esm", absWorkingDir: kok });
await esbuild.build({ ...ortak, entryPoints: { demo: "src/demo/demo.js", kiyas: "src/demo/kiyas.js" }, outdir: path.join(kok, "dist"), format: "esm", absWorkingDir: kok });

for (const f of fs.readdirSync(path.join(kok, "eklenti"), { recursive: true })) {
  const k = path.join(kok, "eklenti", f);
  const h = path.join(hedef, f);
  if (fs.statSync(k).isDirectory()) fs.mkdirSync(h, { recursive: true });
  else fs.copyFileSync(k, h);
}
fs.copyFileSync(path.join(kok, "src", "arayuz", "stil.css"), path.join(hedef, "stil.css"));
fs.copyFileSync(path.join(kok, "src", "arayuz", "stil.css"), path.join(kok, "dist", "stil.css"));
console.log("Eklenti: dist/eklenti (chrome://extensions → Paketlenmemiş öğe yükle)");
