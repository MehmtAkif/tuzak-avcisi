// LLM çıktısının sözleşmesi. İki kullanım:
//  1) jsonSemasi(): OpenRouter'a response_format olarak gider (model serbest metin üretemesin).
//  2) MaddeSemasi / ZarfSemasi: gelen cevap kodda, deterministik olarak yeniden doğrulanır.
// Not: Risk skoru şemada YOK. Skoru model değil, skor.js hesaplar.

import { z } from "zod";
import { KATEGORI_KIMLIKLERI } from "./kategoriler.js";

export const SAYFA_TURLERI = ["kullanim_kosullari", "gizlilik", "abonelik", "uyelik", "diger_sozlesme", "sozlesme_degil"];
export const CIDDIYETLER = ["dusuk", "orta", "yuksek"];

export const MaddeSemasi = z.object({
  madde_id: z.string().regex(/^M\d{1,4}$/, "madde_id 'M12' biçiminde olmalı"),
  kategori: z.enum(KATEGORI_KIMLIKLERI),
  ciddiyet: z.enum(CIDDIYETLER),
  alinti: z.string().min(15, "alıntı en az 15 karakter olmalı").max(600, "alıntı en fazla 600 karakter olmalı"),
  aciklama: z.string().min(10).max(300),
  guven: z.number().min(0).max(1),
});

export const EnjeksiyonSemasi = z.object({
  madde_id: z.string().regex(/^M\d{1,4}$/),
  alinti: z.string().min(5).max(400),
  aciklama: z.string().max(300),
});

/** Tam çıktı (JSON Schema üretimi için). */
// Alan sırası bilinçli: model alanları sırayla üretir. "maddeler" önce gelir ki model, sayfa türüne
// erken karar verip ("sözleşme değil") kendini boş listeye kilitlemesin.
export const CiktiSemasi = z.object({
  maddeler: z.array(MaddeSemasi).max(40),
  enjeksiyon_suphesi: z.array(EnjeksiyonSemasi).max(10),
  sayfa_turu: z.enum(SAYFA_TURLERI),
  genel_not: z.string().max(400),
});

/** Doğrulamada önce zarfı alırız; maddeler tek tek denetlenir ki tek bozuk madde hepsini düşürmesin. */
export const ZarfSemasi = z.object({
  sayfa_turu: z.enum(SAYFA_TURLERI),
  maddeler: z.array(z.unknown()).max(60),
  enjeksiyon_suphesi: z.array(z.unknown()).max(20).default([]),
  genel_not: z.string().max(1000).default(""),
});

// Bazı sağlayıcılar strict modda uzunluk/desen anahtarlarını desteklemiyor.
// Bunları modele giden şemadan çıkarırız; asıl sınırları zaten kodda zod uygular.
const DESTEKLENMEYEN = new Set(["minLength", "maxLength", "pattern", "minItems", "maxItems", "minimum", "maximum", "$schema"]);

function sadelestir(dugum) {
  if (Array.isArray(dugum)) return dugum.map(sadelestir);
  if (!dugum || typeof dugum !== "object") return dugum;
  const yeni = {};
  for (const [k, v] of Object.entries(dugum)) {
    if (DESTEKLENMEYEN.has(k)) continue;
    yeni[k] = sadelestir(v);
  }
  if (yeni.type === "object") {
    yeni.additionalProperties = false;
    yeni.required = Object.keys(yeni.properties ?? {});
  }
  return yeni;
}

/** OpenRouter/OpenAI uyumlu strict JSON Schema. */
export function jsonSemasi() {
  return sadelestir(z.toJSONSchema(CiktiSemasi));
}
