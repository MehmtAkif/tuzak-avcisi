// Node tarafı yardımcılar: .env okuma ve LLM kaseti (kayıt/oynatma).
// Kaset sayesinde eval ve testler anahtar olmadan, aynı cevaplarla tekrar çalıştırılabilir.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function envOku(dosya) {
  const ortam = {};
  if (!fs.existsSync(dosya)) return ortam;
  for (const satir of fs.readFileSync(dosya, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(satir);
    if (m) ortam[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return ortam;
}

/** Rastgele sınır etiketi her çağrıda değiştiği için anahtar hesaplanırken sabitlenir. */
export function kasetAnahtari(model, mesajlar) {
  const govde = JSON.stringify({ model, mesajlar })
    .replace(/VERI_[a-z0-9]{12}/g, "VERI_X")
    .replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, "http://localhost"); // demo sunucusunun portu anahtarı etkilemesin
  return crypto.createHash("sha256").update(govde).digest("hex").slice(0, 20);
}

/**
 * @param {{klasor:string, model:string, canli?:(m:any[])=>Promise<any>, kaydet?:boolean}} ayar
 *  canli verilmezse yalnızca oynatır; kasette yoksa hata verir.
 */
export function kasetliLlm({ klasor, model, canli, kaydet = true }) {
  fs.mkdirSync(klasor, { recursive: true });
  return async (mesajlar) => {
    const anahtar = kasetAnahtari(model, mesajlar);
    const dosya = path.join(klasor, `${anahtar}.json`);
    if (fs.existsSync(dosya) && !process.env.KASET_YENILE) {
      const k = JSON.parse(fs.readFileSync(dosya, "utf8"));
      return { icerik: k.icerik, model: k.model, kullanim: k.kullanim, kasetten: true };
    }
    if (!canli) throw new Error(`Kasette kayıt yok (${anahtar}). Canlı çalıştırmak için --canli kullanın.`);
    const cevap = await canli(mesajlar);
    if (kaydet) fs.writeFileSync(dosya, JSON.stringify({ model: cevap.model, kullanim: cevap.kullanim, icerik: cevap.icerik }, null, 1));
    return cevap;
  };
}
