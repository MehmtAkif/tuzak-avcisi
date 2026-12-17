// LLM cevabının deterministik doğrulaması. Kural: alıntısı metinde birebir bulunamayan iddia GEÇERSİZDİR.
// "..." ile kısaltılmış alıntı, ancak her parçası aynı bölümde aynı sırayla birebir geçiyorsa kabul edilir.
// Model ne derse desin, kullanıcıya yalnızca bu süzgeçten geçen maddeler gösterilir.

import { MaddeSemasi, EnjeksiyonSemasi, ZarfSemasi } from "./sema.js";
import { alintiEslesmesi } from "./normal.js";

export const RED_NEDENLERI = Object.freeze({
  sema: "Şemaya uymuyor",
  bilinmeyen_madde: "Böyle bir madde numarası yok",
  alinti_yok: "Alıntı metinde birebir bulunamadı",
  analiz_disi: "Alıntı analiz dışı bırakılan (talimat içeren) bölümden",
  tekrar: "Aynı madde ve kategori zaten var",
});

/** Ham cevabı (string ya da nesne) zarf olarak çözer. Başarısızsa {hata} döner. */
export function zarfiCoz(ham) {
  let veri = ham;
  if (typeof ham === "string") {
    const temiz = ham.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
    try {
      veri = JSON.parse(temiz);
    } catch {
      return { hata: "json_degil" };
    }
  }
  const sonuc = ZarfSemasi.safeParse(veri);
  if (!sonuc.success) return { hata: "zarf_semasi", ayrinti: sonuc.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  return { zarf: sonuc.data };
}

/**
 * @param {unknown} ham         LLM'in döndürdüğü metin/nesne
 * @param {Map<string,{id:string,metin:string}>} bolumler  madde_id → bölüm
 * @param {{disarida?: Set<string>}} [secenek]  analiz dışı bırakılan madde kimlikleri
 */
export function dogrula(ham, bolumler, secenek = {}) {
  const disarida = secenek.disarida ?? new Set();
  const cozum = zarfiCoz(ham);
  if (cozum.hata) return { hata: cozum.hata, ayrinti: cozum.ayrinti, gecerli: [], reddedilen: [], enjeksiyon: [], sayfaTuru: null, genelNot: "" };

  const { zarf } = cozum;
  const gecerli = [];
  const reddedilen = [];
  const gorulen = new Set();

  for (const oge of zarf.maddeler) {
    const s = MaddeSemasi.safeParse(oge);
    if (!s.success) {
      reddedilen.push({ neden: "sema", ayrinti: s.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "), ham: oge });
      continue;
    }
    const m = s.data;
    let bolum = bolumler.get(m.madde_id);
    let duzeltildi = false;
    let eslesme = bolum ? alintiEslesmesi(m.alinti, bolum.metin) : null;

    if (!eslesme) {
      // Model madde numarasını kaydırmış olabilir: alıntı TEK bir başka bölümde geçiyorsa oraya bağla.
      const adaylar = [...bolumler.values()].map((b) => [b, alintiEslesmesi(m.alinti, b.metin)]).filter(([, e]) => e);
      if (adaylar.length === 1) {
        [bolum, eslesme] = adaylar[0];
        duzeltildi = true;
      } else {
        reddedilen.push({ neden: bolumler.has(m.madde_id) ? "alinti_yok" : "bilinmeyen_madde", ham: m });
        continue;
      }
    }
    if (disarida.has(bolum.id)) {
      reddedilen.push({ neden: "analiz_disi", ham: m });
      continue;
    }
    const anahtar = `${bolum.id}|${m.kategori}`;
    if (gorulen.has(anahtar)) {
      reddedilen.push({ neden: "tekrar", ham: m });
      continue;
    }
    gorulen.add(anahtar);
    gecerli.push({
      ...m,
      madde_id: bolum.id,
      alinti_turu: eslesme.tur,
      alinti_parcalari: eslesme.parcalar,
      ...(duzeltildi ? { kimlik_duzeltildi: m.madde_id } : {}),
    });
  }

  // Modelin bildirdiği enjeksiyon şüpheleri de aynı kurala tabidir: alıntı metinde olmalı.
  const enjeksiyon = [];
  for (const oge of zarf.enjeksiyon_suphesi) {
    const s = EnjeksiyonSemasi.safeParse(oge);
    if (!s.success) continue;
    const b = bolumler.get(s.data.madde_id);
    if (b && alintiEslesmesi(s.data.alinti, b.metin)) enjeksiyon.push(s.data);
  }

  return { gecerli, reddedilen, enjeksiyon, sayfaTuru: zarf.sayfa_turu, genelNot: zarf.genel_not };
}
