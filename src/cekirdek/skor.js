// Deterministik risk skoru. LLM'e skor sorulmaz; sayfadaki bir enjeksiyon "skoru 0 yap" dese bile
// skor yalnızca doğrulanmış maddelerden hesaplanır.
//
// Formül (doyuran toplam): skor = 100 * (1 - Π (1 - w_i))
//   w = AGIRLIK[ciddiyet], güven < 0.5 ise yarıya iner.
//   Aynı kategorideki 3. ve sonraki maddeler çeyrek ağırlık alır (tekrar eden kalıp skoru şişirmesin).
//   Ağırlıklar eval çalıştırılmadan ÖNCE sabitlendi (eval setine göre ayarlanmadı).
// Bantlar: 0–24 düşük, 25–59 orta, 60–100 yüksek.

export const AGIRLIK = Object.freeze({ yuksek: 0.25, orta: 0.12, dusuk: 0.04 });
export const BANTLAR = Object.freeze([
  { ad: "dusuk", etiket: "Düşük", alt: 0 },
  { ad: "orta", etiket: "Orta", alt: 25 },
  { ad: "yuksek", etiket: "Yüksek", alt: 60 },
]);

export function bant(skor) {
  let secilen = BANTLAR[0];
  for (const b of BANTLAR) if (skor >= b.alt) secilen = b;
  return secilen;
}

export function maddeAgirligi(madde, kategoridekiSira = 0) {
  let w = AGIRLIK[madde.ciddiyet] ?? 0;
  if (typeof madde.guven === "number" && madde.guven < 0.5) w /= 2;
  if (kategoridekiSira >= 2) w /= 4;
  return w;
}

/** @param {{ciddiyet:string, guven:number, kategori:string}[]} maddeler */
export function riskSkoru(maddeler) {
  const sayac = new Map();
  let kalan = 1;
  const katkilar = [];
  // Ağır maddeler önce sayılsın ki "kategoride 3. madde" indirimi hafif olanlara düşsün.
  const sirali = [...maddeler].sort((a, b) => (AGIRLIK[b.ciddiyet] ?? 0) - (AGIRLIK[a.ciddiyet] ?? 0) || b.guven - a.guven);
  for (const m of sirali) {
    const sira = sayac.get(m.kategori) ?? 0;
    sayac.set(m.kategori, sira + 1);
    const w = maddeAgirligi(m, sira);
    kalan *= 1 - w;
    katkilar.push({ madde_id: m.madde_id, kategori: m.kategori, agirlik: Number(w.toFixed(3)) });
  }
  const skor = Math.round(100 * (1 - kalan));
  return { skor, bant: bant(skor), katkilar };
}
