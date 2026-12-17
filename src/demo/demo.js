// Demo/test düzeneği: eklentinin AYNI çıkarıcı, çekirdek ve rapor kodunu normal bir web sayfasında çalıştırır.
// Solda hedef sayfa (iframe), sağda yan panelin birebir görünümü. LLM olarak /api (sahte OpenRouter, kasetli)
// kullanılır; böylece Cypress testleri ve demo videosu anahtarsız ve tekrarlanabilir çalışır.
// Eklentideki tek fark: chrome.* mesajlaşması yerine doğrudan fonksiyon çağrısı.

import { gorunurBloklariCikar, sozlesmeSayfasiMi } from "../tarayici/cikarici.js";
import { alintiyiVurgula } from "../tarayici/vurgula.js";
import { analizEt } from "../cekirdek/analiz.js";
import { openRouterIstemcisi, VARSAYILAN_MODEL } from "../cekirdek/llm.js";
import { ciz } from "../arayuz/rapor.js";

const cerceve = document.getElementById("sayfa");
const panel = document.getElementById("kok");
const secici = document.getElementById("hedef");
const parametre = new URLSearchParams(location.search);
const model = parametre.get("model") ?? VARSAYILAN_MODEL;
const otomatik = parametre.get("otomatik") !== "0";
const parcaButcesi = Number(parametre.get("butce") ?? 18000); // küçük bütçe → çok parçalı analiz (kısmi hata demosu için)

// Demo videosu için ekranda altyazı (Cypress çağırır).
window.altyazi = (metin) => {
  const el = document.getElementById("altyazi");
  el.textContent = metin ?? "";
  el.hidden = !metin;
};

const llm = openRouterIstemcisi({ anahtar: "demo-sunucusu", model, adres: `${location.origin}/api`, deneme: 1, zamanAsimiMs: 120000 });

let durum = { asama: "bos" };
const goster = (d) => {
  durum = d;
  ciz(panel, durum, olay);
  panel.setAttribute("data-asama", d.asama);
};

const olay = {
  analizEt: () => analiz(),
  goster: (m) => {
    const bulundu = alintiyiVurgula(cerceve.contentDocument, m.alinti_parcalari);
    panel.setAttribute("data-son-vurgu", bulundu ? m.madde_id : "bulunamadi");
  },
};

async function analiz() {
  const doc = cerceve.contentDocument;
  goster({ asama: "yukleniyor", ilerleme: "Sayfadaki görünür metin okunuyor…" });
  const cikti = gorunurBloklariCikar(doc);
  goster({ asama: "yukleniyor", ilerleme: `${cikti.bloklar.length} metin bloğu modele gönderiliyor (${model})…` });
  try {
    const rapor = await analizEt({ bloklar: cikti.bloklar, gizli: cikti.atlanan, url: doc.location.href, baslik: doc.title }, { llm, parcaButcesi, eszamanli: 1, simdi: () => new Date("2026-12-17T12:00:00Z") });
    window.__sonRapor = rapor;
    goster({ asama: "rapor", rapor });
  } catch (h) {
    goster({ asama: "hata", hata: h.message });
  }
}

function sayfaYuklendi() {
  const tespit = sozlesmeSayfasiMi(cerceve.contentDocument);
  goster({ asama: "tespit", tespit });
  if (tespit.sozlesmeMi && otomatik) analiz();
}

secici.addEventListener("change", () => {
  cerceve.src = secici.value;
});
cerceve.addEventListener("load", sayfaYuklendi);
const ilk = parametre.get("sayfa");
if (ilk) secici.value = ilk;
cerceve.src = secici.value;
