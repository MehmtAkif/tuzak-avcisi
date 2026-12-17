// Doğrulanmış alıntıyı sayfada bulup vurgular. DOM'u değiştirmemek için CSS Custom Highlight API
// (CSS.highlights) kullanılır; alıntı birden çok öğeye yayılsa bile çalışır.
// Eşleme, normal.js'teki karşılaştırma kurallarıyla karakter düzeyinde aynı yapılır.

const AD = "tuzak-avcisi";

function karakterNormal(c) {
  let s = c.normalize("NFKC");
  if (/[‘’‚‛′´`'“”„‟″«»"]/.test(s)) return "'";
  if (/[‐-―−]/.test(s)) return "-";
  if (/[­​-‍⁠﻿]/.test(s)) return "";
  if (/\s/.test(s)) return " ";
  return s.toLocaleLowerCase("tr-TR");
}

/** Belgedeki görünür metni, her normal karakterin kaynağını (düğüm, konum) bilerek düzleştirir. */
function duzlestir(doc) {
  const harita = [];
  let metin = "";
  const y = doc.createTreeWalker(doc.body, 4);
  for (let n = y.nextNode(); n; n = y.nextNode()) {
    const p = n.parentElement;
    if (!p || p.closest("script,style,noscript,[data-tuzak-avcisi]")) continue;
    const v = n.nodeValue;
    for (let i = 0; i < v.length; i++) {
      const k = karakterNormal(v[i]);
      for (const ch of k) {
        if (ch === " " && (metin.endsWith(" ") || metin === "")) continue;
        metin += ch;
        harita.push([n, i]);
      }
    }
    if (!metin.endsWith(" ")) {
      metin += " "; // düğüm sınırı
      harita.push([n, v.length]);
    }
  }
  return { metin, harita };
}

function stilEkle(doc) {
  if (doc.getElementById(`${AD}-stil`)) return;
  const s = doc.createElement("style");
  s.id = `${AD}-stil`;
  s.setAttribute("data-tuzak-avcisi", "");
  s.textContent = `::highlight(${AD}){background:#ffd54a;color:#111}`;
  (doc.head ?? doc.documentElement).appendChild(s);
}

/**
 * @param {Document} doc
 * @param {string[]} parcalar  normal biçimde alıntı parçaları (dogrula.js alinti_parcalari)
 * @returns {boolean} bulundu mu
 */
export function alintiyiVurgula(doc, parcalar) {
  const win = doc.defaultView;
  vurguyuTemizle(doc);
  if (!parcalar?.length) return false;
  const { metin, harita } = duzlestir(doc);
  const araliklar = [];
  let konum = 0;
  for (const p of parcalar) {
    const i = metin.indexOf(p, konum);
    if (i < 0) return false;
    const [bd, bo] = harita[i];
    const [sd, so] = harita[i + p.length - 1];
    const r = doc.createRange();
    r.setStart(bd, bo);
    r.setEnd(sd, Math.min(so + 1, sd.nodeValue.length));
    araliklar.push(r);
    konum = i + p.length;
  }
  if (win.CSS?.highlights && typeof win.Highlight === "function") {
    stilEkle(doc);
    win.CSS.highlights.set(AD, new win.Highlight(...araliklar));
  } else {
    const sec = win.getSelection();
    sec.removeAllRanges();
    sec.addRange(araliklar[0]);
  }
  const el = araliklar[0].startContainer.parentElement;
  el?.scrollIntoView({ block: "center", behavior: "smooth" });
  doc.documentElement.setAttribute("data-tuzak-vurgu", parcalar[0].slice(0, 40));
  return true;
}

export function vurguyuTemizle(doc) {
  doc.defaultView?.CSS?.highlights?.delete(AD);
  doc.documentElement.removeAttribute("data-tuzak-vurgu");
}
