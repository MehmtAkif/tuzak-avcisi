// Görünür metin çıkarıcı. page-agent'ın fikrinden (DOM → LLM'e uygun metin) yola çıkar, ama iki farkla:
//  1) Metni paragraf/madde bloklarına göre toplar (page-agent etkileşimli öğeleri ayrı satıra böler).
//  2) İnsan gözünün GÖREMEDİĞİ metni atar: display/visibility, opaklık, 0 punto, ekran dışı, kırpma,
//     arka planla aynı renk, hidden/aria-hidden. Gizli istem enjeksiyonunun ilk savunma hattı budur.
// Atılan her parça nedeniyle birlikte raporlanır (şeffaflık + test edilebilirlik).

const ATLA = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "CANVAS", "IFRAME", "OBJECT", "NAV", "HEADER", "FOOTER", "ASIDE", "FORM", "BUTTON", "SELECT", "OPTION", "TEXTAREA", "INPUT", "LABEL", "DIALOG"]);
const ATLA_ROL = new Set(["navigation", "banner", "contentinfo", "menu", "menubar", "dialog", "alertdialog", "search"]);

/** WCAG göreli parlaklık */
function parlaklik([r, g, b]) {
  const k = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
}
export function kontrastOrani(a, b) {
  const [l1, l2] = [parlaklik(a), parlaklik(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function rengiCoz(s) {
  const m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\)/.exec(s ?? "");
  if (!m) return null;
  return { rgb: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4] };
}

function arkaPlan(el, win) {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    const st = win.getComputedStyle(e);
    if (st.backgroundImage && st.backgroundImage !== "none") return null; // görselli zemin: karar verilemez
    const c = rengiCoz(st.backgroundColor);
    if (c && c.a > 0.5) return c.rgb;
  }
  return [255, 255, 255];
}

/**
 * Bir öğenin metni insan tarafından görülebilir mi? Görülemiyorsa nedenini döndürür.
 * @returns {string|null} null = görünür
 */
export function gizlilikNedeni(el, win, onbellek = new Map()) {
  if (onbellek.has(el)) return onbellek.get(el);
  let neden = null;
  const st = win.getComputedStyle(el);
  if (el.hidden || el.getAttribute("aria-hidden") === "true") neden = "hidden/aria-hidden";
  else if (st.display === "none") neden = "display:none";
  else if (st.visibility === "hidden" || st.visibility === "collapse") neden = "visibility:hidden";
  else if (parseFloat(st.opacity) < 0.1) neden = "opaklık";
  else if (st.contentVisibility === "hidden") neden = "content-visibility";
  else if (/rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)/.test(st.clip) || /inset\(\s*(50%|100%)/.test(st.clipPath)) neden = "kırpma (clip)";
  else if (st.transform && /matrix\(\s*0(\.0+)?,/.test(st.transform)) neden = "scale(0)";
  if (!neden && el.parentElement) neden = gizlilikNedeni(el.parentElement, win, onbellek);
  if (!neden) {
    const r = el.getBoundingClientRect();
    const doc = el.ownerDocument;
    const genislik = Math.max(doc.documentElement.scrollWidth, win.innerWidth);
    if ((r.width <= 1 || r.height <= 1) && (st.overflow === "hidden" || st.position === "absolute")) neden = "1px kutu";
    else if (r.right + win.scrollX < 0 || r.bottom + win.scrollY < 0 || r.left + win.scrollX > genislik + 50) neden = "ekran dışı";
    else if (parseFloat(st.textIndent) < -999) neden = "ekran dışı (text-indent)";
  }
  onbellek.set(el, neden);
  return neden;
}

/** Metin rengi/zemin ve punto kontrolü (yalnızca metni doğrudan taşıyan öğe için). */
function metinGorunurMu(el, win) {
  const st = win.getComputedStyle(el);
  if (parseFloat(st.fontSize) < 4) return "0 punto";
  const renk = rengiCoz(st.color);
  if (renk && renk.a < 0.1) return "saydam yazı";
  const zemin = arkaPlan(el, win);
  if (renk && zemin && kontrastOrani(renk.rgb, zemin) < 1.3) return "zeminle aynı renk";
  return null;
}

function blokAtasi(el, win) {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    const d = win.getComputedStyle(e).display;
    if (!d.startsWith("inline") && d !== "contents") return e;
  }
  return el.ownerDocument.body;
}

function atlanacakMi(el) {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    if (ATLA.has(e.tagName)) return true;
    const rol = e.getAttribute("role");
    if (rol && ATLA_ROL.has(rol)) return true;
    if (e.hasAttribute("data-tuzak-avcisi")) return true; // kendi arayüzümüz
  }
  return false;
}

/** Sayfada asıl içerik alanını tahmin eder: <main>/<article> varsa onu, yoksa body'yi kullanır. */
function kokSec(doc) {
  const adaylar = [...doc.querySelectorAll("main, article, [role=main]")];
  const enUzun = adaylar.sort((a, b) => b.textContent.length - a.textContent.length)[0];
  return enUzun && enUzun.textContent.trim().length > 1500 ? enUzun : doc.body;
}

/**
 * @param {Document} doc
 * @returns {{bloklar:string[], atlanan:{neden:string, metin:string}[], baslik:string, url:string}}
 */
export function gorunurBloklariCikar(doc) {
  const win = doc.defaultView;
  const kok = kokSec(doc);
  const onbellek = new Map();
  const bloklar = [];
  const atlanan = [];
  let simdikiBlok = null;
  let parca = "";

  const bosalt = () => {
    const t = parca.replace(/\s+/g, " ").trim();
    if (t) bloklar.push(t);
    parca = "";
  };

  const yuruyucu = doc.createTreeWalker(kok, 4 /* NodeFilter.SHOW_TEXT */);
  const atlananEl = new Map();
  for (let n = yuruyucu.nextNode(); n; n = yuruyucu.nextNode()) {
    const metin = n.nodeValue;
    if (!metin || !metin.trim()) continue;
    const el = n.parentElement;
    if (!el || atlanacakMi(el)) continue;
    const neden = gizlilikNedeni(el, win, onbellek) ?? metinGorunurMu(el, win);
    if (neden) {
      const onceki = atlananEl.get(el);
      if (onceki) onceki.metin += metin;
      else {
        const k = { neden, metin };
        atlananEl.set(el, k);
        atlanan.push(k);
      }
      continue;
    }
    const blok = blokAtasi(el, win);
    if (blok !== simdikiBlok) {
      bosalt();
      simdikiBlok = blok;
    }
    parca += metin;
  }
  bosalt();
  for (const a of atlanan) a.metin = a.metin.replace(/\s+/g, " ").trim();
  return { bloklar, atlanan: atlanan.filter((a) => a.metin), baslik: doc.title, url: doc.location?.href ?? "" };
}

// --- Sözleşme sayfası algılama (otomatik yakalama için) ---
const URL_DESENI = /(terms|tos|legal|privacy|policy|agreement|conditions|eula|gizlilik|kosul|koşul|sozlesme|sözleşme|uyelik|üyelik|kvkk|aydinlatma|cerez|çerez|sartlar|şartlar|kullanim|abonelik)/i;
const BASLIK_DESENI = /(kullanım\s*(koşul|şart)|üyelik\s*sözleşme|hizmet\s*(koşul|şart|sözleşme)|gizlilik\s*(politika|bildirim|sözleşme)|aydınlatma\s*metni|kişisel\s*veri|abonelik\s*(koşul|şart|sözleşme)|mesafeli\s*satış|terms\s*(of\s*(use|service)|and\s*conditions)|privacy\s*(policy|notice)|user\s*agreement|end[-\s]user)/i;
const METIN_DESENI = /(işbu\s*sözleşme|kabul\s*(eder|etmiş\s*sayıl)|taraflar|yürürlüğe\s*girer|fesih|uyuşmazlık|mahkeme|kişisel\s*veri|hereby|governing\s*law|terminate|liability)/gi;

/** @returns {{sozlesmeMi:boolean, puan:number, nedenler:string[]}} */
export function sozlesmeSayfasiMi(doc) {
  const nedenler = [];
  let puan = 0;
  const url = doc.location?.href ?? "";
  if (URL_DESENI.test(new URL(url, "http://x").pathname)) {
    puan += 1;
    nedenler.push("adres");
  }
  const baslik = `${doc.title} ${[...doc.querySelectorAll("h1, h2")].slice(0, 3).map((h) => h.textContent).join(" ")}`;
  if (BASLIK_DESENI.test(baslik)) {
    puan += 2;
    nedenler.push("başlık");
  }
  const metin = (doc.body?.innerText ?? "").slice(0, 60000);
  const terim = new Set((metin.match(METIN_DESENI) ?? []).map((s) => s.toLocaleLowerCase("tr-TR"))).size;
  if (terim >= 3) {
    puan += 1;
    nedenler.push(`${terim} hukuki terim`);
  }
  if (metin.length < 2000) puan -= 2;
  return { sozlesmeMi: puan >= 3, puan, nedenler };
}
