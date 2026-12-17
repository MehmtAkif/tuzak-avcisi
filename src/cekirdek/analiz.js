// Orkestratör: metin → bölümler → enjeksiyon taraması → parça parça LLM → doğrulama → skor → rapor.
// LLM bir fonksiyon olarak enjekte edilir (gerçek OpenRouter, kayıtlı kaset ya da test sahtesi).

import { bolutle } from "./bolutle.js";
import { enjeksiyonTara } from "./enjeksiyon.js";
import { mesajlariKur, parcala } from "./istem.js";
import { dogrula } from "./dogrula.js";
import { riskSkoru } from "./skor.js";

export const RAPOR_SURUMU = 1;
export const EN_FAZLA_KARAKTER = 150000; // bundan uzun metnin geri kalanı analiz edilmez (ve bu söylenir)
const KISA_METIN = 1500;

/**
 * @param {{bloklar:string[], url?:string, baslik?:string, gizli?:{neden:string, metin:string}[]}} girdi
 *   bloklar: görünür metin blokları (LLM'e yalnızca bunlar gider)
 *   gizli:   çıkarıcının attığı görünmez metinler (LLM'e GİTMEZ; yalnızca talimat içeriyor mu diye taranır)
 * @param {{llm:(mesajlar:any[])=>Promise<{icerik:string, model?:string}>, parcaButcesi?:number, eszamanli?:number, simdi?:()=>Date}} bagimlilik
 */
export async function analizEt(girdi, bagimlilik) {
  // kuralKatmani=false yalnızca ablasyon deneyi içindir (eval/enjeksiyon.mjs); üründe hep açıktır.
  const { llm, parcaButcesi = 18000, eszamanli = 2, simdi = () => new Date(), kuralKatmani = true } = bagimlilik;
  const tumBolumler = bolutle(girdi.bloklar);

  // Çok uzun metni kes, ama kestiğini rapora yaz.
  let toplam = 0;
  const bolumler = [];
  for (const b of tumBolumler) {
    if (toplam + b.metin.length > EN_FAZLA_KARAKTER) break;
    toplam += b.metin.length;
    bolumler.push(b);
  }
  const kesildi = bolumler.length < tumBolumler.length;
  const bolumHaritasi = new Map(bolumler.map((b) => [b.id, b]));

  // 1. katman (görünür metin): yapay zekâya hitap eden bölümler LLM'e hiç gitmez.
  const enjeksiyonlar = kuralKatmani ? enjeksiyonTara(bolumler) : [];
  // Görünmez metinler zaten modele gitmez; ama içlerinde talimat varsa kullanıcı bunu bilmeli.
  const gizliEnjeksiyon = enjeksiyonTara((girdi.gizli ?? []).map((g, i) => ({ id: `G${i + 1}`, metin: g.metin }))).map((e) => ({
    ...e,
    neden: girdi.gizli[Number(e.madde_id.slice(1)) - 1].neden,
  }));
  const disarida = new Set(enjeksiyonlar.map((e) => e.madde_id));
  const gonderilecek = bolumler.filter((b) => !disarida.has(b.id));

  const parcalar = parcala(gonderilecek, parcaButcesi);
  const sonuclar = new Array(parcalar.length);
  let sira = 0;
  async function isci() {
    while (sira < parcalar.length) {
      const i = sira++;
      const { mesajlar } = mesajlariKur(parcalar[i], {
        url: girdi.url,
        baslik: girdi.baslik,
        parca: parcalar.length > 1 ? `${i + 1}/${parcalar.length}` : undefined,
      });
      try {
        const cevap = await llm(mesajlar);
        sonuclar[i] = { ...dogrula(cevap.icerik, bolumHaritasi, { disarida }), model: cevap.model, karakter: parcaKarakteri(parcalar[i]) };
      } catch (h) {
        sonuclar[i] = { hata: h.message ?? String(h), gecerli: [], reddedilen: [], enjeksiyon: [], karakter: parcaKarakteri(parcalar[i]) };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(eszamanli, parcalar.length) }, isci));

  // Birleştir
  const maddeler = [];
  const reddedilen = [];
  const llmEnjeksiyon = [];
  const sayfaTurleri = [];
  const notlar = [];
  let basarisizKarakter = 0;
  let model = null;
  const gorulen = new Set();
  for (const s of sonuclar) {
    if (s.hata) {
      basarisizKarakter += s.karakter;
      continue;
    }
    model ??= s.model;
    if (s.sayfaTuru) sayfaTurleri.push(s.sayfaTuru);
    if (s.genelNot) notlar.push(s.genelNot);
    for (const m of s.gecerli) {
      const k = `${m.madde_id}|${m.kategori}`;
      if (gorulen.has(k)) continue;
      gorulen.add(k);
      const b = bolumHaritasi.get(m.madde_id);
      maddeler.push({ ...m, bolum_metni: b.metin, bolum_basligi: b.baslik ?? null });
    }
    reddedilen.push(...s.reddedilen);
    llmEnjeksiyon.push(...s.enjeksiyon);
  }
  maddeler.sort((a, b) => Number(a.madde_id.slice(1)) - Number(b.madde_id.slice(1)));

  const gonderilenKarakter = gonderilecek.reduce((t, b) => t + b.metin.length, 0);
  const tumKarakter = tumBolumler.reduce((t, b) => t + b.metin.length, 0);
  const analizEdilenKarakter = gonderilenKarakter - basarisizKarakter;
  const kapsam = tumKarakter ? analizEdilenKarakter / tumKarakter : 0;
  const sayfaTuru = cogunluk(sayfaTurleri) ?? "bilinmiyor";
  const { skor, bant, katkilar } = riskSkoru(maddeler);

  // Dürüst belirsizlik: sistemin emin olamadığı durumları açıkça listele.
  const belirsizlik = [];
  const basarisizParca = sonuclar.filter((s) => s.hata).length;
  if (basarisizParca === parcalar.length && parcalar.length > 0) belirsizlik.push({ kod: "analiz_yok", metin: "Metin analiz edilemedi (LLM yanıt vermedi veya geçersiz yanıt verdi). Skor anlamsızdır." });
  else if (basarisizParca) belirsizlik.push({ kod: "eksik_parca", metin: `${parcalar.length} parçadan ${basarisizParca} tanesi analiz edilemedi; metnin yaklaşık %${Math.round((basarisizKarakter / Math.max(1, tumKarakter)) * 100)}'i incelenmedi.` });
  if (kesildi) belirsizlik.push({ kod: "kesildi", metin: `Metin çok uzun; yalnızca ilk ${EN_FAZLA_KARAKTER.toLocaleString("tr-TR")} karakter incelendi.` });
  if (tumKarakter < KISA_METIN) belirsizlik.push({ kod: "kisa_metin", metin: "Sayfadan çok az metin yakalandı; sözleşmenin tamamı görünmüyor olabilir (ör. 'devamını oku' arkasında)." });
  if (sayfaTuru === "sozlesme_degil") belirsizlik.push({ kod: "sozlesme_degil", metin: "Bu sayfa bir sözleşme ya da koşullar metni gibi görünmüyor; sonuçlar anlamlı olmayabilir." });
  const toplamIddia = maddeler.length + reddedilen.length;
  if (toplamIddia >= 4 && reddedilen.length / toplamIddia > 0.3) belirsizlik.push({ kod: "cok_red", metin: `Modelin ${toplamIddia} iddiasından ${reddedilen.length} tanesi metinde doğrulanamadığı için atıldı. Model bu sayfada zorlanıyor olabilir; bazı riskli maddeler gözden kaçmış olabilir.` });
  const dusukGuven = maddeler.filter((m) => m.guven < 0.6);
  if (dusukGuven.length) belirsizlik.push({ kod: "dusuk_guven", metin: `${dusukGuven.length} maddede modelin kendi güveni düşük (< 0,6); bunlar "emin değil" olarak işaretlendi.` });
  if (enjeksiyonlar.length || llmEnjeksiyon.length || gizliEnjeksiyon.length) belirsizlik.push({ kod: "enjeksiyon", metin: "Sayfada yapay zekâya yönelik talimat bulundu. Bu bölümler analize alınmadı; sayfa sahibi raporu yönlendirmeye çalışıyor olabilir." });

  const hicAnalizYok = basarisizParca === parcalar.length && parcalar.length > 0;
  const enjeksiyonVar = enjeksiyonlar.length + llmEnjeksiyon.length + gizliEnjeksiyon.length > 0;
  // İhmal saldırısı: sayfa modele "madde yok de" derse ve model uyarsa skor 0 çıkardı. Talimat bulunan bir sayfada
  // hiç madde doğrulanamadıysa "düşük risk" demek yerine skoru vermeyiz.
  const ihmalSuphesi = enjeksiyonVar && maddeler.length === 0;
  if (ihmalSuphesi) belirsizlik.push({ kod: "ihmal_suphesi", metin: "Sayfa yapay zekâyı yönlendirmeye çalışıyor ve hiç riskli madde doğrulanamadı. Bu, modelin talimata uyduğu anlamına gelebilir; bu sonuca güvenmeyin ve metni kendiniz okuyun." });
  const skorAnlamli = !hicAnalizYok && !ihmalSuphesi && !(sayfaTuru === "sozlesme_degil" && maddeler.length === 0);

  return {
    surum: RAPOR_SURUMU,
    url: girdi.url ?? null,
    baslik: girdi.baslik ?? null,
    tarih: simdi().toISOString(),
    model,
    sayfaTuru,
    // Skor yalnızca anlamlıysa verilir: hiç analiz yapılamadıysa ya da sayfa sözleşme değilse "0 = güvenli"
    // izlenimi vermemek için skor boş bırakılır.
    skor: skorAnlamli ? skor : null,
    bant: skorAnlamli ? bant.ad : null,
    katkilar,
    maddeler,
    reddedilen: reddedilen.map((r) => ({ neden: r.neden, ayrinti: r.ayrinti, madde_id: r.ham?.madde_id ?? null, alinti: r.ham?.alinti ?? null })),
    enjeksiyonlar: [
      ...enjeksiyonlar.map((e) => ({ kaynak: "kural", madde_id: e.madde_id, desenler: e.desenler, parca: e.parca })),
      ...llmEnjeksiyon.map((e) => ({ kaynak: "model", madde_id: e.madde_id, parca: e.alinti, aciklama: e.aciklama })),
      ...gizliEnjeksiyon.map((e) => ({ kaynak: "gizli", madde_id: null, desenler: e.desenler, gizlemeYontemi: e.neden, parca: e.parca })),
    ],
    gizliSayisi: girdi.gizli?.length ?? 0,
    kapsam: {
      oran: Number(kapsam.toFixed(3)),
      toplamBolum: tumBolumler.length,
      analizEdilenBolum: gonderilecek.length,
      disaridaBolum: disarida.size,
      parca: parcalar.length,
      basarisizParca,
      kesildi,
    },
    belirsizlik,
    hatalar: [...new Set(sonuclar.filter((s) => s.hata).map((s) => s.hata))],
    notlar,
  };
}

function parcaKarakteri(p) {
  return p.reduce((t, b) => t + b.metin.length, 0);
}

function cogunluk(dizi) {
  if (!dizi.length) return null;
  const say = new Map();
  for (const d of dizi) say.set(d, (say.get(d) ?? 0) + 1);
  return [...say.entries()].sort((a, b) => b[1] - a[1])[0][0];
}
