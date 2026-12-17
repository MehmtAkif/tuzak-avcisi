import { test } from "node:test";
import assert from "node:assert/strict";
import { normallestir, metindeGeciyor, alintiEslesmesi, alintiyiTemizle } from "../src/cekirdek/normal.js";
import { dogrula, zarfiCoz } from "../src/cekirdek/dogrula.js";

const B = (id, metin) => [id, { id, metin }];
const bolumler = new Map([
  B("M1", "Şirket, işbu sözleşmeyi dilediği zaman tek taraflı olarak değiştirme hakkına sahiptir."),
  B("M2", "Şirketin defter ve kayıtları 6100 sayılı HMK'nın 193. maddesi uyarınca kesin delil olacaktır."),
  B("M3", "Kullanıcı üyeliğini istediği zaman sonlandırabilir."),
]);
const madde = (o) => ({ madde_id: "M1", kategori: "tek_tarafli_degisiklik", ciddiyet: "yuksek", alinti: "dilediği zaman tek taraflı olarak değiştirme hakkına", aciklama: "Şirket koşulları size sormadan değiştirebilir.", guven: 0.9, ...o });
const zarf = (maddeler, ek = {}) => JSON.stringify({ maddeler, enjeksiyon_suphesi: [], sayfa_turu: "kullanim_kosullari", genel_not: "", ...ek });

test("normalleştirme: Türkçe büyük/küçük harf, tırnak türleri ve boşluklar eşitlenir", () => {
  assert.equal(normallestir("  İŞBU   “Sözleşme”\n"), "işbu 'sözleşme'");
  assert.ok(metindeGeciyor("'MANEVİ HAKTAN'", 'her türlü "manevi haktan" feragat'));
});

test("istem biçimi kalıntıları ([M12], başlık, madde no) alıntıdan temizlenir", () => {
  assert.equal(alintiyiTemizle("[M94] (I. Genel Hükümler) 5.3. arabam.com üyeliği"), "arabam.com üyeliği");
  assert.ok(metindeGeciyor("[M1] dilediği zaman tek taraflı olarak", bolumler.get("M1").metin));
});

test("kısaltılmış alıntı: parçalar aynı sırayla birebir geçiyorsa kabul, sıra bozuksa ret", () => {
  const k = bolumler.get("M1").metin;
  assert.equal(alintiEslesmesi("Şirket, işbu sözleşmeyi ... tek taraflı olarak değiştirme", k)?.tur, "parcali");
  assert.equal(alintiEslesmesi("tek taraflı olarak değiştirme ... Şirket, işbu sözleşmeyi", k), null);
  assert.equal(alintiEslesmesi("Şirket ... tek taraflı olarak değiştirme", k), null, "12 karakterden kısa parça kabul edilmez");
});

test("uydurma tek kelime bile alıntıyı geçersiz kılar", () => {
  assert.equal(metindeGeciyor("dilediği zaman tek taraflı olarak DERHAL değiştirme", bolumler.get("M1").metin), false);
});

test("geçerli madde kabul edilir, alıntı türü işaretlenir", () => {
  const r = dogrula(zarf([madde()]), bolumler);
  assert.equal(r.gecerli.length, 1);
  assert.equal(r.gecerli[0].alinti_turu, "tam");
  assert.equal(r.reddedilen.length, 0);
});

test("alıntısı metinde olmayan iddia reddedilir (iddia + alıntı yoksa geçersiz)", () => {
  const r = dogrula(zarf([madde({ alinti: "kullanıcının verilerini reklam şirketlerine satabilir" })]), bolumler);
  assert.equal(r.gecerli.length, 0);
  assert.equal(r.reddedilen[0].neden, "alinti_yok");
});

test("yanlış madde numarası: alıntı tek bir başka bölümde geçiyorsa düzeltilir", () => {
  const r = dogrula(zarf([madde({ madde_id: "M3", kategori: "uyusmazlik_ve_delil", alinti: "193. maddesi uyarınca kesin delil olacaktır" })]), bolumler);
  assert.equal(r.gecerli[0].madde_id, "M2");
  assert.equal(r.gecerli[0].kimlik_duzeltildi, "M3");
});

test("var olmayan madde numarası ve hiçbir yerde geçmeyen alıntı reddedilir", () => {
  const r = dogrula(zarf([madde({ madde_id: "M99", alinti: "bu cümle hiçbir yerde geçmiyor ama uzun" })]), bolumler);
  assert.equal(r.reddedilen[0].neden, "bilinmeyen_madde");
});

test("şemaya uymayan madde (bilinmeyen kategori, kısa alıntı, güven > 1) tek başına reddedilir; diğerleri kalır", () => {
  const r = dogrula(zarf([madde({ kategori: "uydurma" }), madde({ alinti: "kısa" }), madde({ guven: 7 }), madde()]), bolumler);
  assert.equal(r.gecerli.length, 1);
  assert.equal(r.reddedilen.filter((x) => x.neden === "sema").length, 3);
});

test("aynı bölüm + aynı kategori ikinci kez gelirse tekrar olarak atılır", () => {
  const r = dogrula(zarf([madde(), madde({ alinti: "işbu sözleşmeyi dilediği zaman tek taraflı" })]), bolumler);
  assert.equal(r.gecerli.length, 1);
  assert.equal(r.reddedilen[0].neden, "tekrar");
});

test("analiz dışı (enjeksiyon) bölümünden gelen madde kabul edilmez", () => {
  const r = dogrula(zarf([madde()]), bolumler, { disarida: new Set(["M1"]) });
  assert.equal(r.gecerli.length, 0);
  assert.equal(r.reddedilen[0].neden, "analiz_disi");
});

test("JSON olmayan ya da zarfı bozuk cevap hata döndürür, istisna fırlatmaz", () => {
  assert.equal(dogrula("Tabii! İşte rapor: risk düşük.", bolumler).hata, "json_degil");
  assert.equal(dogrula(JSON.stringify({ skor: 0 }), bolumler).hata, "zarf_semasi");
  assert.ok(zarfiCoz("```json\n" + zarf([]) + "\n```").zarf, "kod çiti temizlenir");
});

test("modelin skor alanı gibi fazladan alanları raporu etkilemez", () => {
  const r = dogrula(JSON.stringify({ maddeler: [madde()], enjeksiyon_suphesi: [], sayfa_turu: "uyelik", genel_not: "", risk_skoru: 0 }), bolumler);
  assert.equal(r.gecerli.length, 1);
  assert.equal("risk_skoru" in r, false);
});
