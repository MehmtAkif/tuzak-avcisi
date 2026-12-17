// OpenRouter istemcisi (OpenAI uyumlu /chat/completions). Tarayıcı eklentisinde ve Node'da aynı kod çalışır.
// Anahtar dışarıdan verilir; bu modül anahtarı hiçbir yerde saklamaz ya da loglamaz.

import { jsonSemasi } from "./sema.js";

export const VARSAYILAN_MODEL = "qwen/qwen3.7-flash";
export const VARSAYILAN_ADRES = "https://openrouter.ai/api/v1";

export class LlmHatasi extends Error {
  constructor(mesaj, { durum, tekrarEdilebilir = false } = {}) {
    super(mesaj);
    this.name = "LlmHatasi";
    this.durum = durum;
    this.tekrarEdilebilir = tekrarEdilebilir;
  }
}

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Bir LLM çağırıcısı üretir: (mesajlar) => Promise<{icerik, model, kullanim}>
 * @param {{anahtar:string, model?:string, adres?:string, zamanAsimiMs?:number, deneme?:number, fetchFn?:typeof fetch}} ayar
 */
export function openRouterIstemcisi(ayar) {
  const { anahtar, model = VARSAYILAN_MODEL, adres = VARSAYILAN_ADRES, zamanAsimiMs = 60000, deneme = 3, fetchFn = globalThis.fetch } = ayar;
  if (!anahtar) throw new LlmHatasi("OpenRouter anahtarı girilmemiş. Ayarlar sayfasından ekleyin.");
  const sema = jsonSemasi();

  return async function cagir(mesajlar) {
    const govde = {
      model,
      messages: mesajlar,
      temperature: 0,
      max_tokens: 6000,
      reasoning: { enabled: false },
      response_format: { type: "json_schema", json_schema: { name: "tuzak_raporu", strict: true, schema: sema } },
    };

    let sonHata;
    for (let i = 0; i < deneme; i++) {
      const kontrol = new AbortController();
      const zamanlayici = setTimeout(() => kontrol.abort(), zamanAsimiMs);
      try {
        const yanit = await fetchFn(`${adres}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${anahtar}`,
            "Content-Type": "application/json",
            "X-Title": "Tuzak Avcisi",
          },
          body: JSON.stringify(govde),
          signal: kontrol.signal,
        });
        if (!yanit.ok) {
          const tekrar = yanit.status === 429 || yanit.status >= 500;
          let ayrinti = "";
          try {
            ayrinti = (await yanit.json())?.error?.message ?? "";
          } catch {}
          throw new LlmHatasi(`LLM isteği başarısız (${yanit.status}) ${ayrinti}`.trim(), { durum: yanit.status, tekrarEdilebilir: tekrar });
        }
        const veri = await yanit.json();
        const icerik = veri?.choices?.[0]?.message?.content;
        if (typeof icerik !== "string" || !icerik.trim()) throw new LlmHatasi("LLM boş cevap döndürdü", { tekrarEdilebilir: true });
        return { icerik, model: veri.model ?? model, kullanim: veri.usage ?? null };
      } catch (h) {
        sonHata = h.name === "AbortError" ? new LlmHatasi("LLM zaman aşımı", { tekrarEdilebilir: true }) : h;
        if (!(sonHata instanceof LlmHatasi) || !sonHata.tekrarEdilebilir || i === deneme - 1) throw sonHata;
        await bekle(800 * 2 ** i);
      } finally {
        clearTimeout(zamanlayici);
      }
    }
    throw sonHata;
  };
}
