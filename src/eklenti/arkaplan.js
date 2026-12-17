// Arka plan service worker'ı: analizi yönetir. Akış:
//   içerik betiği → (tespit) → [otomatikse] metni çıkar → analizEt (OpenRouter) → durum → yan panel + rozet
// Anahtar chrome.storage.local'da durur; yalnızca OpenRouter'a Authorization başlığı olarak gider.

import { analizEt } from "../cekirdek/analiz.js";
import { openRouterIstemcisi, VARSAYILAN_MODEL, VARSAYILAN_ADRES } from "../cekirdek/llm.js";

const durumlar = new Map(); // sekmeId → durum
const ONBELLEK_ANAHTARI = "raporOnbellegi";
const ONBELLEK_BOYU = 20;

chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});

async function ayarlar() {
  const a = await chrome.storage.local.get(["anahtar", "model", "adres", "otomatik"]);
  return { anahtar: a.anahtar ?? "", model: a.model || VARSAYILAN_MODEL, adres: a.adres || VARSAYILAN_ADRES, otomatik: a.otomatik ?? true };
}

function durumAyarla(sekmeId, durum) {
  durumlar.set(sekmeId, durum);
  chrome.storage.session?.set({ [`durum:${sekmeId}`]: durum }).catch(() => {});
  chrome.runtime.sendMessage({ tur: "durum", sekmeId, durum }).catch(() => {});
  rozet(sekmeId, durum);
}

async function durumGetir(sekmeId) {
  if (durumlar.has(sekmeId)) return durumlar.get(sekmeId);
  const k = `durum:${sekmeId}`;
  const s = await chrome.storage.session?.get(k).catch(() => ({}));
  return s?.[k] ?? { asama: "bos" };
}

function rozet(sekmeId, durum) {
  const renk = { yuksek: "#b42318", orta: "#b54708", dusuk: "#2e6b3a" };
  let metin = "";
  let arka = "#5d5d63";
  if (durum.asama === "yukleniyor") metin = "…";
  else if (durum.asama === "tespit" && durum.tespit?.sozlesmeMi) metin = "?";
  else if (durum.asama === "hata") (metin = "!"), (arka = "#b42318");
  else if (durum.asama === "rapor") {
    metin = durum.rapor.skor === null ? "?" : String(durum.rapor.skor);
    arka = renk[durum.rapor.bant] ?? arka;
  }
  chrome.action.setBadgeText({ tabId: sekmeId, text: metin }).catch(() => {});
  chrome.action.setBadgeBackgroundColor({ tabId: sekmeId, color: arka }).catch(() => {});
}

async function icerigeSor(sekmeId, mesaj) {
  try {
    return await chrome.tabs.sendMessage(sekmeId, mesaj);
  } catch {
    // Eklenti kurulmadan önce açılmış sekme: içerik betiğini şimdi enjekte et.
    await chrome.scripting.executeScript({ target: { tabId: sekmeId }, files: ["icerik.js"] });
    return await chrome.tabs.sendMessage(sekmeId, mesaj);
  }
}

async function metinOzeti(bloklar) {
  const veri = new TextEncoder().encode(bloklar.join("\n"));
  const ozet = await crypto.subtle.digest("SHA-256", veri);
  return [...new Uint8Array(ozet)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function onbellektenAl(anahtar) {
  const o = (await chrome.storage.local.get(ONBELLEK_ANAHTARI))[ONBELLEK_ANAHTARI] ?? [];
  return o.find((x) => x.anahtar === anahtar)?.rapor ?? null;
}
async function onbellegeYaz(anahtar, rapor) {
  const o = (await chrome.storage.local.get(ONBELLEK_ANAHTARI))[ONBELLEK_ANAHTARI] ?? [];
  const yeni = [{ anahtar, rapor }, ...o.filter((x) => x.anahtar !== anahtar)].slice(0, ONBELLEK_BOYU);
  await chrome.storage.local.set({ [ONBELLEK_ANAHTARI]: yeni });
}

async function analizBaslat(sekmeId, { onbellekKullan = true } = {}) {
  const ayar = await ayarlar();
  if (!ayar.anahtar) {
    durumAyarla(sekmeId, { asama: "hata", hata: "OpenRouter anahtarı girilmemiş. Ayarlar sayfasından kendi anahtarınızı ekleyin.", ayarGerekli: true });
    return;
  }
  durumAyarla(sekmeId, { asama: "yukleniyor", ilerleme: "Sayfadaki görünür metin okunuyor…" });
  let cikti;
  try {
    cikti = await icerigeSor(sekmeId, { tur: "cikar" });
    if (cikti?.hata) throw new Error(cikti.hata);
  } catch (h) {
    durumAyarla(sekmeId, { asama: "hata", hata: `Bu sayfanın metni okunamadı (${h.message}). Tarayıcının kendi sayfalarında ve Chrome Web Mağazası'nda eklentiler çalışamaz.` });
    return;
  }
  const ozet = `${ayar.model}|${cikti.url}|${await metinOzeti(cikti.bloklar)}`;
  if (onbellekKullan) {
    const eski = await onbellektenAl(ozet);
    if (eski) {
      durumAyarla(sekmeId, { asama: "rapor", rapor: { ...eski, onbellekten: true }, atlanan: cikti.atlanan.length });
      return;
    }
  }
  durumAyarla(sekmeId, { asama: "yukleniyor", ilerleme: `${cikti.bloklar.length} metin bloğu modele gönderiliyor (${ayar.model})…` });
  try {
    const llm = openRouterIstemcisi({ anahtar: ayar.anahtar, model: ayar.model, adres: ayar.adres });
    const rapor = await analizEt({ bloklar: cikti.bloklar, gizli: cikti.atlanan, url: cikti.url, baslik: cikti.baslik }, { llm });
    if (rapor.skor !== null) await onbellegeYaz(ozet, rapor);
    durumAyarla(sekmeId, { asama: "rapor", rapor });
  } catch (h) {
    durumAyarla(sekmeId, { asama: "hata", hata: h.message ?? String(h) });
  }
}

chrome.runtime.onMessage.addListener((mesaj, gonderen, yanitla) => {
  (async () => {
    if (mesaj?.tur === "tespit" && gonderen.tab?.id !== undefined) {
      const sekmeId = gonderen.tab.id;
      const simdiki = await durumGetir(sekmeId);
      if (simdiki.asama === "yukleniyor") return yanitla({});
      durumAyarla(sekmeId, { asama: "tespit", tespit: mesaj.tespit });
      const ayar = await ayarlar();
      if (mesaj.tespit.sozlesmeMi && ayar.otomatik && ayar.anahtar) analizBaslat(sekmeId);
      return yanitla({});
    }
    if (mesaj?.tur === "durum-iste") return yanitla(await durumGetir(mesaj.sekmeId));
    if (mesaj?.tur === "analiz") {
      analizBaslat(mesaj.sekmeId, { onbellekKullan: !mesaj.zorla });
      return yanitla({ tamam: true });
    }
    if (mesaj?.tur === "goster") return yanitla(await icerigeSor(mesaj.sekmeId, { tur: "vurgula", parcalar: mesaj.parcalar }));
    if (mesaj?.tur === "ayarlari-ac") {
      chrome.runtime.openOptionsPage();
      return yanitla({});
    }
    yanitla({});
  })();
  return true; // async yanıt
});

chrome.tabs.onUpdated.addListener((sekmeId, degisim) => {
  if (degisim.status === "loading" && degisim.url) {
    durumlar.delete(sekmeId);
    chrome.storage.session?.remove(`durum:${sekmeId}`).catch(() => {});
    chrome.runtime.sendMessage({ tur: "durum", sekmeId, durum: { asama: "bos" } }).catch(() => {});
  }
});
chrome.tabs.onRemoved.addListener((sekmeId) => {
  durumlar.delete(sekmeId);
  chrome.storage.session?.remove(`durum:${sekmeId}`).catch(() => {});
});
