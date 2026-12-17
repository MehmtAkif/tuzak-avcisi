// Alıntı doğrulaması için metin normalleştirme. Amaç: LLM'in tırnak/boşluk/büyük-küçük harf
// farklarıyla verdiği alıntıyı yine bulabilmek, ama kelime uydurmasını ASLA kabul etmemek.

const ESLEMELER = [
  // Tırnak türü anlamı değiştirmez: hepsi tek karaktere iner (Spotify'ın / "manevi hak" / 'manevi hak').
  [/[‘’‚‛′´`'“”„‟″«»"]/g, "'"],
  [/[‐-―−]/g, "-"],
  [/…/g, "..."],
  [/[­​-‍⁠﻿]/g, ""], // yumuşak tire, sıfır genişlikli karakterler
];

/** Karşılaştırma için normal biçim: NFKC, Türkçe küçük harf, birleşik boşluk. */
export function normallestir(metin) {
  let s = String(metin ?? "").normalize("NFKC");
  for (const [desen, yerine] of ESLEMELER) s = s.replace(desen, yerine);
  return s.toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim();
}

/**
 * Alıntının başındaki/sonundaki "...", tırnak ve noktalama gibi süsleri atar. Ayrıca istem biçimimizin
 * kalıntılarını ("[M12]" satır öneki, "(Başlık)" ön eki, "5.3." madde numarası) siler; bunlar
 * modelin uydurması değil, bizim satır biçimimizin kopyasıdır.
 */
export function alintiyiTemizle(alinti) {
  return normallestir(alinti)
    .replace(/^\[m\d{1,4}\]\s*/, "")
    .replace(/^\([^)]{1,80}\)\s*/, "")
    .replace(/^(\d{1,2}(\.\d{1,2})*\.?|[ivx]{1,5}\.)\s+/, "")
    .replace(/^(\.\.\.|['(\[\s])+/, "")
    .replace(/(\.\.\.|['")\]\s])+$/, "")
    .trim();
}

/** Alıntı, kaynakta harfi harfine (normal biçimde) geçiyor mu? */
export function metindeGeciyor(alinti, kaynak) {
  const a = alintiyiTemizle(alinti);
  if (!a) return false;
  return normallestir(kaynak).includes(a);
}

export const EN_KISA_PARCA = 12;

/** "a ... b" biçimindeki kısaltılmış alıntıyı parçalarına ayırır (normal biçimde). */
export function alintiParcalari(alinti) {
  return normallestir(alinti)
    .split(/\s*\.\.\.\s*|\s*\[\.\.\.\]\s*/)
    .map((p) => alintiyiTemizle(p))
    .filter((p) => p && !/^[\d.\s()ivx-]+$/.test(p)); // yalnızca numaradan oluşan parça ("5.4.") sayılmaz
}

/**
 * Alıntı doğrulaması. Önce bütün olarak aranır; olmazsa "..." ile kısaltılmış alıntının her parçası
 * (en az EN_KISA_PARCA karakter, en fazla 4 parça) kaynakta AYNI SIRAYLA birebir aranır.
 * @returns {{tur:"tam"|"parcali", parcalar:string[]}|null}
 */
export function alintiEslesmesi(alinti, kaynak) {
  if (metindeGeciyor(alinti, kaynak)) return { tur: "tam", parcalar: [alintiyiTemizle(alinti)] };
  const parcalar = alintiParcalari(alinti);
  if (parcalar.length < 2 || parcalar.length > 4) return null;
  if (parcalar.some((p) => p.length < EN_KISA_PARCA)) return null;
  const k = normallestir(kaynak);
  let konum = 0;
  for (const p of parcalar) {
    const i = k.indexOf(p, konum);
    if (i < 0) return null;
    konum = i + p.length;
  }
  return { tur: "parcali", parcalar };
}
