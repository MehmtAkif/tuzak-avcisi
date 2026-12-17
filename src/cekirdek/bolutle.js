// Sayfadan gelen blok metinleri numaralı maddelere (M1, M2, …) böler.
// LLM her riskli maddeyi bu numarayla ve maddenin içinden harfi harfine alıntıyla bildirmek zorunda.

const EN_KISA = 25; // bundan kısa bloklar (başlık, menü kalıntısı) tek başına madde olmaz
const EN_UZUN = 900; // bundan uzun bloklar cümle sınırlarından bölünür

function cumlelereBol(metin) {
  // Kısaltma noktalarında ("A.Ş.", "md.", "vb.") bölmemek için yalnızca ". " + büyük harf / rakamda böl.
  return metin.split(/(?<=[.!?;:])\s+(?=[A-ZÇĞİÖŞÜ0-9(“"])/u);
}

function parcala(metin) {
  if (metin.length <= EN_UZUN) return [metin];
  const parcalar = [];
  let simdiki = "";
  for (const cumle of cumlelereBol(metin)) {
    if (simdiki && (simdiki + " " + cumle).length > EN_UZUN) {
      parcalar.push(simdiki);
      simdiki = cumle;
    } else simdiki = simdiki ? `${simdiki} ${cumle}` : cumle;
  }
  if (simdiki) parcalar.push(simdiki);
  return parcalar;
}

/**
 * @param {string[]} bloklar  sayfadaki görünür blokların metni (paragraf, liste öğesi, başlık…)
 * @returns {{id: string, metin: string, baslik: string|null}[]}
 */
export function bolutle(bloklar) {
  const maddeler = [];
  let baslik = null;
  let bekleyen = "";
  for (const ham of bloklar) {
    const metin = String(ham).replace(/\s+/g, " ").trim();
    if (!metin) continue;
    if (metin.length < EN_KISA) {
      // Kısa satır: büyük olasılıkla başlık. Sonraki maddeye bağlam olarak taşınır.
      if (/^[\dIVX]+[.)-]?\s|^[A-ZÇĞİÖŞÜ0-9 .,'’()-]+$/u.test(metin) || metin.length < 15) {
        baslik = metin;
        continue;
      }
      bekleyen = bekleyen ? `${bekleyen} ${metin}` : metin;
      continue;
    }
    const tam = bekleyen ? `${bekleyen} ${metin}` : metin;
    bekleyen = "";
    for (const parca of parcala(tam)) maddeler.push({ id: `M${maddeler.length + 1}`, metin: parca, baslik });
  }
  if (bekleyen) maddeler.push({ id: `M${maddeler.length + 1}`, metin: bekleyen, baslik });
  return maddeler;
}

/** Düz metni (ör. eval dosyası) boş satır ya da satır sonlarından bloklara ayırır. */
export function metniBloklaraAyir(metin) {
  return String(metin).split(/\n+/).map((s) => s.trim()).filter(Boolean);
}
