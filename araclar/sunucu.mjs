// Geliştirme/demo sunucusu (bağımlılıksız).
//  - Proje klasörünü statik sunar (demo sayfası, test sayfaları, dist/).
//  - POST /api/chat/completions: OpenRouter'ın birebir yanıt biçimini taklit eder (sahte LLM sunucusu).
//      KASET=oynat (varsayılan): yalnızca eval/kaset'teki kayıtlardan yanıt verir; kayıt yoksa 503.
//      KASET=kaydet: kayıt yoksa .env'deki anahtarla OpenRouter'a gider ve yanıtı kaydeder.
//    Anahtar tarayıcıya hiç gelmez; yalnızca bu süreçte, kaydet modunda kullanılır.
//  Çalıştırma: node araclar/sunucu.mjs [--port=8093] [--kaydet]

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { envOku, kasetliLlm } from "../eval/kaset.mjs";
import { openRouterIstemcisi } from "../src/cekirdek/llm.js";

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (ad) => process.argv.find((a) => a.startsWith(`--${ad}=`))?.split("=")[1];
const PORT = Number(arg("port") ?? process.env.PORT ?? 8093);
const MOD = process.argv.includes("--kaydet") ? "kaydet" : (process.env.KASET ?? "oynat");
const GECIKME = Number(arg("gecikme") ?? 0); // demo videosu: kasetten oynatılan cevaba gerçekçi bekleme süresi (ms)
const env = envOku(path.join(kok, ".env"));
const TURLER = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".mp4": "video/mp4" };

function llmOlustur(model) {
  const canli = MOD === "kaydet" ? openRouterIstemcisi({ anahtar: env.OPENROUTER_API_KEY, model }) : undefined;
  return kasetliLlm({ klasor: path.join(kok, "eval", "kaset"), model, canli });
}

async function govdeOku(istek) {
  const parcalar = [];
  for await (const p of istek) parcalar.push(p);
  return JSON.parse(Buffer.concat(parcalar).toString("utf8"));
}

const sunucu = http.createServer(async (istek, yanit) => {
  const url = new URL(istek.url, `http://localhost:${PORT}`);
  if (istek.method === "POST" && url.pathname === "/api/chat/completions") {
    try {
      const govde = await govdeOku(istek);
      // Demo için hata enjeksiyonu: istemde "[[DEMO_HATA]]" geçerse 503 döner (kısmi başarısızlığı göstermek için).
      if (JSON.stringify(govde.messages).includes("DEMO_HATA")) throw Object.assign(new Error("Demo: sağlayıcı geçici olarak yanıt vermedi"), { durum: 503 });
      const llm = llmOlustur(govde.model);
      const c = await llm(govde.messages);
      if (GECIKME && c.kasetten) await new Promise((r) => setTimeout(r, GECIKME));
      yanit.writeHead(200, { "Content-Type": "application/json" });
      yanit.end(JSON.stringify({ model: c.model, choices: [{ message: { role: "assistant", content: c.icerik } }], usage: c.kullanim, kasetten: !!c.kasetten }));
      console.log(`[llm] ${c.kasetten ? "kaset" : "CANLI"} ${govde.model}`);
    } catch (h) {
      yanit.writeHead(h.durum ?? 503, { "Content-Type": "application/json" });
      yanit.end(JSON.stringify({ error: { message: h.message } }));
      console.log(`[llm] HATA ${h.message}`);
    }
    return;
  }
  let yol = decodeURIComponent(url.pathname);
  if (yol.endsWith("/")) yol += "index.html";
  const dosya = path.normalize(path.join(kok, yol));
  if (!dosya.startsWith(kok) || /[\\/](\.env|node_modules[\\/]\.cache)/.test(dosya) || path.basename(dosya).startsWith(".env")) {
    yanit.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("yasak");
    return;
  }
  fs.readFile(dosya, (hata, veri) => {
    if (hata) return yanit.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("bulunamadı");
    yanit.writeHead(200, { "Content-Type": TURLER[path.extname(dosya)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    yanit.end(veri);
  });
});

sunucu.listen(PORT, () => console.log(`Tuzak Avcısı demo: http://localhost:${PORT}/demo/  (kaset modu: ${MOD})`));
