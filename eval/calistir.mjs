// Mini eval: 6 gerçek Türkçe sözleşme metni × altın etiketler.
//   node eval/calistir.mjs           → kasetten oynatır (anahtar gerekmez, sonuç birebir tekrar eder)
//   node eval/calistir.mjs --canli   → kasette olmayan çağrıları OpenRouter'a yapar ve kaydeder
// Çıktı: eval/sonuclar/ozet.md ve eval/sonuclar/ozet.json
//
// Eşleştirme kuralı (önceden sabitlendi):
//   Bir tahmin, bir altın maddeyle "aynı yeri" gösteriyorsa eşleşir: altın alıntılardan biri tahminin
//   bölümünde (madde metninde) geçiyorsa. Kategori de aynıysa "tam eşleşme" sayılır.
//   Yakalanan = en az bir tahminle eşleşen altın madde. Kaçırılan = hiçbir tahminle eşleşmeyen altın madde.
//   Yanlış alarm = hiçbir altın maddeyle eşleşmeyen tahmin (aynı bölüme düşen ikinci kategori dahil değil).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { envOku, kasetliLlm } from "./kaset.mjs";
import { openRouterIstemcisi } from "../src/cekirdek/llm.js";
import { metniBloklaraAyir } from "../src/cekirdek/bolutle.js";
import { analizEt } from "../src/cekirdek/analiz.js";
import { normallestir, metindeGeciyor } from "../src/cekirdek/normal.js";
import { KATEGORILER } from "../src/cekirdek/kategoriler.js";

const kok = path.dirname(fileURLToPath(import.meta.url));
const proje = path.join(kok, "..");
const canliMi = process.argv.includes("--canli");
const env = envOku(path.join(proje, ".env"));
const model = process.env.OPENROUTER_MODEL ?? env.OPENROUTER_MODEL ?? "qwen/qwen3.7-flash";
const canli = canliMi ? openRouterIstemcisi({ anahtar: process.env.OPENROUTER_API_KEY ?? env.OPENROUTER_API_KEY, model }) : undefined;
const llm = kasetliLlm({ klasor: path.join(kok, "kaset"), model, canli });

export function eslestir(rapor, altin) {
  const tahminler = rapor.maddeler.map((m) => ({ ...m, eslesenAltin: [] }));
  const altinlar = altin.maddeler.map((g) => ({ ...g, eslesenTahmin: [], tamEslesme: false }));
  for (const g of altinlar) {
    for (const t of tahminler) {
      const yer = g.alintilar.some((q) => metindeGeciyor(q, t.bolum_metni) || metindeGeciyor(q, t.alinti) || normallestir(q).includes(normallestir(t.alinti)));
      if (!yer) continue;
      g.eslesenTahmin.push(t.madde_id);
      t.eslesenAltin.push(g.id);
      if (t.kategori === g.kategori) g.tamEslesme = true;
    }
  }
  const yakalanan = altinlar.filter((g) => g.eslesenTahmin.length);
  const kacirilan = altinlar.filter((g) => !g.eslesenTahmin.length);
  const yanlisAlarm = tahminler.filter((t) => !t.eslesenAltin.length);
  const cekirdek = altinlar.filter((g) => !g.hafif);
  const sayi = {
    altin: altinlar.length,
    cekirdekAltin: cekirdek.length,
    tahmin: tahminler.length,
    yakalanan: yakalanan.length,
    cekirdekYakalanan: cekirdek.filter((g) => g.eslesenTahmin.length).length,
    kategoriDogru: altinlar.filter((g) => g.tamEslesme).length,
    kacirilan: kacirilan.length,
    yanlisAlarm: yanlisAlarm.length,
  };
  sayi.duyarlilik = sayi.altin ? sayi.yakalanan / sayi.altin : 0;
  sayi.cekirdekDuyarlilik = sayi.cekirdekAltin ? sayi.cekirdekYakalanan / sayi.cekirdekAltin : 0;
  sayi.kesinlik = sayi.tahmin ? (sayi.tahmin - sayi.yanlisAlarm) / sayi.tahmin : 0;
  return { sayi, yakalanan, kacirilan, yanlisAlarm, altinlar, tahminler };
}

const yuzde = (x) => `%${Math.round(x * 100)}`;
const kisalt = (s, n = 110) => (s.length > n ? s.slice(0, n - 1) + "…" : s).replace(/\|/g, "/").replace(/\n/g, " ");
const kat = (k) => KATEGORILER[k]?.ad ?? k;

const hakem = JSON.parse(fs.readFileSync(path.join(kok, "altin", "hakem.json"), "utf8")).kararlar;
const hakemKarari = (belge, t) => hakem[`${belge}|${t.madde_id}|${t.kategori}`]?.karar ?? "incelenmedi";

async function ana() {
  const dosyalar = fs.readdirSync(path.join(kok, "altin")).filter((f) => f.endsWith(".json") && !["hakem.json", "ham-parmak-izi.json"].includes(f)).sort();
  const eksik = dosyalar.map((f) => f.replace(/\.json$/, ".txt")).filter((f) => !fs.existsSync(path.join(kok, "ham", f)));
  if (eksik.length) {
    console.error(`eval/ham/ içinde ${eksik.length} metin yok (${eksik.join(", ")}).\nHam sözleşme metinleri telif nedeniyle repoya konmadı; son sonuçlar eval/sonuclar/ozet.md içinde.\nYeniden üretmek için metinleri eval/altin/*.json içindeki url'lerden alıp eval/ham/<belge>.txt olarak kaydedin\n(eval/altin/ham-parmak-izi.json ile aynı metin olduğunu doğrulayabilirsiniz).`);
    process.exit(2);
  }
  const sonuclar = [];
  for (const f of dosyalar) {
    const altin = JSON.parse(fs.readFileSync(path.join(kok, "altin", f), "utf8"));
    const metin = fs.readFileSync(path.join(kok, "ham", `${altin.belge}.txt`), "utf8");
    const rapor = await analizEt({ bloklar: metniBloklaraAyir(metin), url: altin.belge }, { llm, simdi: () => new Date("2026-12-17T12:00:00Z") });
    const e = eslestir(rapor, altin);
    for (const t of e.yanlisAlarm) t.hakem = hakemKarari(altin.belge, t);
    e.sayi.gercekYanlisAlarm = e.yanlisAlarm.filter((t) => t.hakem !== "gercek").length;
    e.sayi.hakemsiz = e.yanlisAlarm.filter((t) => t.hakem === "incelenmedi").length;
    sonuclar.push({ altin, rapor, e });
    console.log(`${altin.belge.padEnd(18)} skor ${String(rapor.skor).padStart(3)} | altın ${e.sayi.altin} tahmin ${e.sayi.tahmin} | yakalanan ${e.sayi.yakalanan} kaçan ${e.sayi.kacirilan} yanlış alarm ${e.sayi.yanlisAlarm} | red ${rapor.reddedilen.length}`);
  }

  const T = (k) => sonuclar.reduce((t, s) => t + s.e.sayi[k], 0);
  const toplamRed = sonuclar.reduce((t, s) => t + s.rapor.reddedilen.length, 0);
  const toplam = {
    altin: T("altin"), cekirdekAltin: T("cekirdekAltin"), tahmin: T("tahmin"), yakalanan: T("yakalanan"), cekirdekYakalanan: T("cekirdekYakalanan"),
    kategoriDogru: T("kategoriDogru"), kacirilan: T("kacirilan"), yanlisAlarm: T("yanlisAlarm"), reddedilen: toplamRed,
    gercekYanlisAlarm: T("gercekYanlisAlarm"), hakemsiz: T("hakemsiz"),
  };
  toplam.hakemKesinlik = (toplam.tahmin - toplam.gercekYanlisAlarm) / toplam.tahmin;
  toplam.duyarlilik = toplam.yakalanan / toplam.altin;
  toplam.cekirdekDuyarlilik = toplam.cekirdekYakalanan / toplam.cekirdekAltin;
  toplam.kesinlik = (toplam.tahmin - toplam.yanlisAlarm) / toplam.tahmin;
  toplam.redOrani = toplamRed / (toplamRed + toplam.tahmin);

  // Markdown
  const md = [];
  md.push(`# Mini eval sonuçları`, ``);
  md.push(`Model: \`${model}\` · reasoning kapalı · temperature 0 · ${new Date().toISOString().slice(0, 10)} · kaynak: \`eval/kaset/\` (tekrar üretilebilir)`, ``);
  md.push(`| Belge | Skor | Altın madde | Tahmin | Yakalanan | Kaçırılan | Yanlış alarm (katı) | Yanlış alarm (hakem sonrası) | Kategori de doğru | Atılan iddia |`);
  md.push(`|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|`);
  for (const { altin, rapor, e } of sonuclar) {
    md.push(`| [${altin.ad}](${altin.url}) | ${rapor.skor} (${rapor.bant}) | ${e.sayi.altin} | ${e.sayi.tahmin} | ${e.sayi.yakalanan} | ${e.sayi.kacirilan} | ${e.sayi.yanlisAlarm} | ${e.sayi.gercekYanlisAlarm} | ${e.sayi.kategoriDogru} | ${rapor.reddedilen.length} |`);
  }
  md.push(`| **Toplam** | | **${toplam.altin}** | **${toplam.tahmin}** | **${toplam.yakalanan}** | **${toplam.kacirilan}** | **${toplam.yanlisAlarm}** | **${toplam.gercekYanlisAlarm}** | **${toplam.kategoriDogru}** | **${toplamRed}** |`, ``);
  md.push(`- Duyarlılık (yakalanan / altın): **${yuzde(toplam.duyarlilik)}**; "hafif" işaretliler hariç çekirdek maddelerde **${yuzde(toplam.cekirdekDuyarlilik)}**`);
  md.push(`- Kesinlik, katı (altın setle eşleşen tahmin / tahmin): **${yuzde(toplam.kesinlik)}**`);
  md.push(`- Kesinlik, hakem sonrası (elle "gerçek risk" bulunan eşleşmesizler doğru sayılınca): **${yuzde(toplam.hakemKesinlik)}**${toplam.hakemsiz ? ` (${toplam.hakemsiz} yanlış alarm henüz incelenmedi)` : ""}`);
  md.push(`- Kategori uyumu (yakalananlar içinde kategorisi de doğru): **${yuzde(toplam.kategoriDogru / Math.max(1, toplam.yakalanan))}**`);
  md.push(`- Doğrulayıcının attığı iddia oranı: **${yuzde(toplam.redOrani)}** (alıntısı metinde birebir bulunamayan ya da şemaya uymayan iddialar kullanıcıya hiç gösterilmedi)`, ``);

  for (const { altin, rapor, e } of sonuclar) {
    md.push(`## ${altin.ad}`, ``);
    md.push(`Skor **${rapor.skor}** (${rapor.bant}) · ${rapor.kapsam.toplamBolum} bölüm · ${rapor.kapsam.parca} parça · belirsizlik: ${rapor.belirsizlik.map((b) => b.kod).join(", ") || "yok"}`, ``);
    md.push(`**Yakalanan (${e.yakalanan.length})**`, ``);
    for (const g of e.yakalanan) md.push(`- ${g.id} ${kat(g.kategori)}${g.tamEslesme ? "" : " _(kategori farklı)_"}: ${g.not} → ${g.eslesenTahmin.join(", ")}`);
    md.push(``, `**Kaçırılan (${e.kacirilan.length})**`, ``);
    for (const g of e.kacirilan) md.push(`- ${g.id} ${kat(g.kategori)}${g.hafif ? " _(hafif)_" : ""}: ${g.not} — "${kisalt(g.alintilar[0], 90)}"`);
    md.push(``, `**Yanlış alarm (${e.yanlisAlarm.length})**`, ``);
    for (const t of e.yanlisAlarm) {
      const h = hakem[`${altin.belge}|${t.madde_id}|${t.kategori}`];
      const etiket = t.hakem === "gercek" ? "✔ hakem: gerçek risk" : t.hakem === "yanlis" ? "✘ hakem: yanlış alarm" : "? incelenmedi";
      md.push(`- ${t.madde_id} ${kat(t.kategori)} (${t.ciddiyet}, güven ${t.guven}) **[${etiket}]**: "${kisalt(t.alinti, 100)}"${h ? ` — _${h.not}_` : ""}`);
    }
    if (rapor.reddedilen.length) {
      md.push(``, `**Doğrulayıcının attığı iddialar (${rapor.reddedilen.length})**`, ``);
      for (const r of rapor.reddedilen) md.push(`- ${r.neden} · ${r.madde_id ?? "?"}: "${kisalt(r.alinti ?? r.ayrinti ?? "", 120)}"`);
    }
    md.push(``);
  }

  const cikti = path.join(kok, "sonuclar");
  fs.mkdirSync(cikti, { recursive: true });
  fs.writeFileSync(path.join(cikti, "ozet.md"), md.join("\n"));
  fs.writeFileSync(
    path.join(cikti, "ozet.json"),
    JSON.stringify(
      {
        model,
        toplam,
        belgeler: sonuclar.map(({ altin, rapor, e }) => ({
          belge: altin.belge,
          skor: rapor.skor,
          bant: rapor.bant,
          sayi: e.sayi,
          kacirilan: e.kacirilan.map((g) => g.id),
          yanlisAlarm: e.yanlisAlarm.map((t) => ({ madde_id: t.madde_id, kategori: t.kategori, hakem: t.hakem, alinti: t.alinti })),
          belirsizlik: rapor.belirsizlik.map((b) => b.kod),
        })),
      },
      null,
      1,
    ),
  );
  console.log(`\nToplam: duyarlılık ${yuzde(toplam.duyarlilik)} (çekirdek ${yuzde(toplam.cekirdekDuyarlilik)}), kesinlik ${yuzde(toplam.kesinlik)} (hakem sonrası ${yuzde(toplam.hakemKesinlik)}, incelenmemiş ${toplam.hakemsiz}), red oranı ${yuzde(toplam.redOrani)}`);
  console.log(`Yazıldı: eval/sonuclar/ozet.md`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await ana();
