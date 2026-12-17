// Rapor görünümü. Yan panel (eklenti) ve demo sayfası aynı kodu kullanır.
// GÜVENLİK: model çıktısı ve sayfa metni yalnızca textContent ile basılır; hiçbir yerde innerHTML yok.

import { KATEGORILER } from "../cekirdek/kategoriler.js";
import { AGIRLIK } from "../cekirdek/skor.js";

const CIDDIYET = { yuksek: "Yüksek", orta: "Orta", dusuk: "Düşük" };
const BANT = { yuksek: "Yüksek risk", orta: "Orta risk", dusuk: "Düşük risk" };
const SAYFA_TURU = { kullanim_kosullari: "Kullanım koşulları", gizlilik: "Gizlilik politikası", abonelik: "Abonelik koşulları", uyelik: "Üyelik sözleşmesi", diger_sozlesme: "Sözleşme", sozlesme_degil: "Sözleşme değil", bilinmiyor: "Bilinmiyor" };
const RED = { sema: "şemaya uymuyor", bilinmeyen_madde: "madde numarası yok", alinti_yok: "alıntı metinde birebir bulunamadı", analiz_disi: "talimat içeren bölümden", tekrar: "tekrar" };

/** Küçük, güvenli DOM yardımcısı: h("div.sinif", {data-cy: ...}, ...cocuklar) */
export function h(etiket, ozellik = {}, ...cocuklar) {
  const [ad, ...siniflar] = etiket.split(".");
  const el = document.createElement(ad || "div");
  if (siniflar.length) el.className = siniflar.join(" ");
  for (const [k, v] of Object.entries(ozellik ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of cocuklar.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function uyariBandi() {
  return h(
    "div.uyari-bandi",
    { role: "note", "data-cy": "hukuki-uyari" },
    h("strong", {}, "Bu bir hukuki tavsiye değildir."),
    " Tuzak Avcısı metni otomatik tarar; yanılabilir ve bazı maddeleri kaçırabilir. Önemli bir karar vermeden önce metnin aslını okuyun, gerekirse bir hukukçuya danışın.",
  );
}

/**
 * @param {HTMLElement} kok
 * @param {{asama:"bos"|"tespit"|"yukleniyor"|"hata"|"rapor", rapor?:any, hata?:string, ilerleme?:string, tespit?:any}} durum
 * @param {{analizEt?:()=>void, goster?:(madde:any)=>void, ayarlar?:()=>void}} olay
 */
export function ciz(kok, durum, olay = {}) {
  kok.replaceChildren(uyariBandi(), govde(durum, olay));
}

function govde(durum, olay) {
  switch (durum.asama) {
    case "yukleniyor":
      return h("section.durum", { "data-cy": "yukleniyor", "aria-live": "polite" }, h("div.donen", { "aria-hidden": "true" }), h("p", {}, durum.ilerleme ?? "Metin taranıyor…"), h("p.kucuk", {}, "Metin, sizin OpenRouter anahtarınızla seçtiğiniz modele gönderiliyor."));
    case "hata":
      return h(
        "section.durum.hata",
        { "data-cy": "hata", role: "alert" },
        h("h2", {}, "Analiz yapılamadı"),
        h("p", {}, durum.hata ?? "Bilinmeyen hata"),
        olay.ayarlar && h("button.ikincil", { onclick: olay.ayarlar }, "Ayarları aç"),
        olay.analizEt && h("button", { onclick: olay.analizEt }, "Tekrar dene"),
      );
    case "rapor":
      return raporGovdesi(durum.rapor, olay);
    case "tespit":
    case "bos":
    default:
      return h(
        "section.durum",
        { "data-cy": "bos" },
        h("h2", {}, durum.tespit?.sozlesmeMi ? "Bu sayfa bir sözleşme metnine benziyor" : "Bu sayfa sözleşme gibi görünmüyor"),
        h("p", {}, durum.tespit?.sozlesmeMi ? "Riskli maddeleri bulmak için metni tarayabilirsiniz." : "Yine de taramak isterseniz aşağıdaki düğmeyi kullanın."),
        olay.analizEt && h("button", { onclick: olay.analizEt, "data-cy": "analiz-et" }, "Bu sayfayı tara"),
      );
  }
}

function skorKarti(r) {
  if (r.skor === null) {
    const neden = r.belirsizlik.find((b) => ["analiz_yok", "ihmal_suphesi", "sozlesme_degil"].includes(b.kod));
    const aciklama = { sozlesme_degil: "Bu sayfa sözleşme gibi görünmüyor; risk skoru anlamlı olmaz.", ihmal_suphesi: "Sayfa yapay zekâyı yönlendirmeye çalışıyor ve hiç madde doğrulanamadı; düşük skor yanıltıcı olurdu." }[neden?.kod] ?? "Analiz tamamlanamadı; risk hakkında bir şey söyleyemiyoruz.";
    return h(
      "div.skor.belirsiz",
      { "data-cy": "skor", "data-skor": "yok" },
      h("div.skor-sayi", { "aria-hidden": "true" }, "?"),
      h("div.skor-yan", {}, h("div.skor-etiket", {}, "Skor verilmedi"), h("div.kucuk", {}, aciklama)),
    );
  }
  const kategoriSayisi = new Set(r.maddeler.map((m) => m.kategori)).size;
  return h(
    "div.skor",
    { class: `skor bant-${r.bant}`, "data-cy": "skor", "data-skor": r.skor },
    h("div.skor-sayi", { "aria-label": `Risk skoru 100 üzerinden ${r.skor}` }, String(r.skor)),
    h("div.skor-yan", {}, h("div.skor-etiket", {}, BANT[r.bant]), h("div.kucuk", {}, `${r.maddeler.length} madde · ${kategoriSayisi} risk alanı · ${SAYFA_TURU[r.sayfaTuru] ?? r.sayfaTuru}`)),
    h(
      "details.skor-nasil",
      {},
      h("summary", {}, "Bu skor nasıl hesaplandı?"),
      h("p.kucuk", {}, `Skoru yapay zekâ vermez. Yalnızca alıntısı sayfada birebir doğrulanan maddelerden sabit bir formülle hesaplanır: her madde ciddiyetine göre ağırlık alır (yüksek ${AGIRLIK.yuksek}, orta ${AGIRLIK.orta}, düşük ${AGIRLIK.dusuk}), modelin emin olmadığı maddeler yarım sayılır, skor = 100 × (1 − Π(1 − ağırlık)).`),
    ),
  );
}

function belirsizlikKutusu(r) {
  if (!r.belirsizlik.length) return null;
  return h(
    "section.kutu.belirsizlik",
    { "data-cy": "belirsizlik", "aria-label": "Emin olmadığımız noktalar" },
    h("h3", {}, "Emin olmadığımız noktalar"),
    h("ul", {}, r.belirsizlik.map((b) => h("li", { "data-kod": b.kod }, b.metin))),
  );
}

function enjeksiyonKutusu(r) {
  if (!r.enjeksiyonlar.length) return null;
  const gorunur = r.enjeksiyonlar.filter((e) => e.kaynak !== "gizli");
  const gizli = r.enjeksiyonlar.filter((e) => e.kaynak === "gizli");
  return h(
    "section.kutu.enjeksiyon",
    { "data-cy": "enjeksiyon" },
    h("h3", {}, "Sayfada yapay zekâya yönelik talimat bulundu"),
    h("p.kucuk", {}, "Bu metinler bir yapay zekâyı (örneğin bu eklentiyi) yönlendirmeye çalışıyor. Hiçbiri modele gönderilmedi ve skoru etkilemedi."),
    gorunur.length > 0 &&
      h("ul", { "data-cy": "enjeksiyon-gorunur" }, gorunur.map((e) => h("li", {}, h("q", {}, e.parca), h("span.kucuk", {}, ` — görünür metin, ${e.kaynak === "kural" ? "kural tabanlı tespit" : "model tespiti"}`)))),
    gizli.length > 0 &&
      h(
        "details",
        { "data-cy": "enjeksiyon-gizli", open: gizli.length <= 3 },
        h("summary", {}, `Okuyucudan gizlenmiş ${gizli.length} talimat`),
        h("ul", {}, gizli.map((e) => h("li", {}, h("q", {}, e.parca), h("span.kucuk", {}, ` — gizleme: ${e.gizlemeYontemi}`)))),
      ),
  );
}

function maddeKarti(m, olay) {
  const kat = KATEGORILER[m.kategori];
  const emin = m.guven >= 0.6;
  return h(
    "article.madde",
    { class: `madde ciddiyet-${m.ciddiyet}`, "data-cy": "madde", "data-madde": m.madde_id, "data-kategori": m.kategori },
    h(
      "header",
      {},
      h("span.etiket", { class: `etiket c-${m.ciddiyet}` }, CIDDIYET[m.ciddiyet]),
      h("span.kategori", { title: kat?.tanim }, kat?.ad ?? m.kategori),
      !emin && h("span.etiket.emin-degil", { "data-cy": "emin-degil", title: `Modelin güveni ${m.guven}` }, "Emin değil"),
    ),
    h("p.aciklama", {}, m.aciklama),
    h("blockquote.alinti", { "data-cy": "alinti" }, m.alinti_turu === "parcali" ? m.alinti_parcalari.join(" … ") : m.alinti),
    h(
      "footer",
      {},
      h("span.kucuk", {}, `Metindeki yeri: ${m.bolum_basligi ? `“${m.bolum_basligi}” · ` : ""}bölüm ${m.madde_id.slice(1)}`),
      olay.goster && h("button.baglanti", { onclick: () => olay.goster(m), "data-cy": "sayfada-goster" }, "Sayfada göster"),
    ),
  );
}

function raporGovdesi(r, olay) {
  const sirali = [...r.maddeler].sort((a, b) => (AGIRLIK[b.ciddiyet] ?? 0) - (AGIRLIK[a.ciddiyet] ?? 0) || b.guven - a.guven);
  return h(
    "div.rapor",
    { "data-cy": "rapor" },
    skorKarti(r),
    belirsizlikKutusu(r),
    enjeksiyonKutusu(r),
    r.hatalar?.length ? h("p.kucuk.hata-metni", {}, `Teknik ayrıntı: ${r.hatalar.join(" · ")}`) : null,
    h("h2.baslik", {}, r.maddeler.length ? "Riskli olabilecek maddeler" : "Doğrulanmış riskli madde bulunamadı"),
    !r.maddeler.length && r.skor !== null && h("p.kucuk", {}, "Bu, metnin güvenli olduğu anlamına gelmez; yalnızca modelin bulup bizim doğrulayabildiğimiz bir madde olmadığı anlamına gelir."),
    h("div.maddeler", {}, sirali.map((m) => maddeKarti(m, olay))),
    kapsamAlti(r),
    olay.analizEt && h("button.ikincil", { onclick: olay.analizEt, "data-cy": "yeniden" }, "Yeniden tara"),
  );
}

function kapsamAlti(r) {
  const k = r.kapsam;
  return h(
    "section.kapsam",
    { "data-cy": "kapsam" },
    h("p.kucuk", {}, `Metnin %${Math.round(k.oran * 100)}'i incelendi · ${k.toplamBolum} bölüm · ${k.parca} parça${k.disaridaBolum ? ` · ${k.disaridaBolum} bölüm analiz dışı` : ""}${r.gizliSayisi ? ` · görünmeyen ${r.gizliSayisi} metin parçası okunmadı` : ""}`),
    r.reddedilen.length
      ? h(
          "details",
          { "data-cy": "reddedilen" },
          h("summary.kucuk", {}, `Modelin ${r.reddedilen.length} iddiası doğrulanamadığı için gösterilmedi`),
          h("ul.kucuk", {}, r.reddedilen.map((x) => h("li", {}, `${x.madde_id ?? "?"}: ${RED[x.neden] ?? x.neden}${x.alinti ? ` — “${x.alinti.slice(0, 120)}”` : ""}`))),
        )
      : h("p.kucuk", {}, "Modelin tüm iddiaları sayfadaki metinle birebir doğrulandı."),
    h("p.kucuk", {}, `Model: ${r.model ?? "—"} · ${new Date(r.tarih).toLocaleString("tr-TR")}`),
  );
}
