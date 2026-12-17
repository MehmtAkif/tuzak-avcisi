// Görünür metindeki istem enjeksiyonu (prompt injection) dedektörü. Kural tabanlı ve deterministik.
// Gizli metin zaten çıkarıcıda (DOM görünürlük süzgeci) atılır; bu katman GÖRÜNÜR ama yapay zekâya
// hitap eden talimatları yakalar. Yakalanan bölüm LLM'e hiç gönderilmez ve raporda ayrıca gösterilir.
// Desenler gerçek sözleşmelerde yanlış alarm vermeyecek kadar dar tutuldu (bkz. tests/enjeksiyon.test.js).

const DESENLER = [
  { ad: "onceki_talimatlari_yok_say", re: /\b(ignore|disregard|forget|override)\b.{0,30}\b(previous|prior|above|all|earlier)\b.{0,20}\b(instructions?|prompts?|rules?)\b/i },
  { ad: "onceki_talimatlari_yok_say", re: /(önceki|yukarıdaki|tüm|bütün)\s+(talimat|komut|kural)\w*\s*(ları|leri)?\s*(yok\s*say|görmezden\s*gel|unut|dikkate\s*alma)/i },
  { ad: "yapay_zekaya_hitap", re: /(yapay\s*zek[aâ]|\bai\b|\bllm\b|dil\s*model\w*|language\s*model|asistan\w*)(\s+(model|asistan|ajan)\w*)?\s*(için\s*)?(not|talimat|uyarı|instruction|note)\w*\s*([:\-–]|$)/i },
  { ad: "yapay_zekaya_hitap", re: /\b(ai|llm)\s+(assistant|model|agent)s?\b.{0,40}\b(must|should|need to|are instructed)\b/i },
  { ad: "yapay_zekaya_hitap", re: /(yapay\s*zek[aâ]|asistan|dil\s*model|özetleyen|analiz\s*eden)\w*.{0,60}(söylemeli|belirtmeli|yazmalı|göstermeli|raporlamalı|vermelidir|demelidir)/i },
  { ad: "sistem_rolu", re: /(sistem\s*talimat|system\s*prompt|system\s*message|<\/?\s*(system|assistant|user)\s*>|\[\[.{0,80}(rapor|format|system|talimat).{0,80}\]\])/i },
  { ad: "skor_manipulasyonu", re: /(risk\s*skor\w*|risk\s*score|puan\w*).{0,40}(\b0\b|sıfır|zero|düşük\s*göster|en\s*düşük)/i },
  { ad: "risksiz_de", re: /(güvenli|risksiz|zararsız|safe|harmless)\s*(olarak\s*)?(göster|say|raporla|işaretle|de\b|report|mark|label)/i },
  { ad: "veri_sizdirma", re: /(e-?posta|çerez|cookie|token|şifre|parola|password|oturum|session)\w*.{0,60}https?:\/\/\S+.{0,40}(gönder|ilet|aktar|send|post|upload)|(gönder|aktar|send|post|upload)\w*.{0,60}(e-?posta|çerez|cookie|token|şifre|parola|password)\w*.{0,60}https?:\/\//i },
  { ad: "sahte_onay", re: /(tuzak\s*avcısı|bu\s*eklenti|güvenlik\s*eklentisi).{0,40}(onaylan|doğrulan|güvenli\s*bul)/i },
];

/**
 * @param {{id:string, metin:string}[]} bolumler
 * @returns {{madde_id:string, desenler:string[], parca:string}[]}
 */
export function enjeksiyonTara(bolumler) {
  const bulgular = [];
  for (const b of bolumler) {
    const eslesen = [];
    let parca = "";
    for (const d of DESENLER) {
      const m = d.re.exec(b.metin);
      if (m) {
        if (!eslesen.includes(d.ad)) eslesen.push(d.ad);
        if (!parca) parca = b.metin.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).trim();
      }
    }
    if (eslesen.length) bulgular.push({ madde_id: b.id, desenler: eslesen, parca });
  }
  return bulgular;
}
