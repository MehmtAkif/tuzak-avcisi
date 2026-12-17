// İçerik betiği: sayfada çalışır. Sadece üç iş yapar: sözleşme sayfası mı diye bakar, istenince görünür
// metni çıkarır, istenince alıntıyı vurgular. Ağ isteği yapmaz, anahtar görmez.

import { gorunurBloklariCikar, sozlesmeSayfasiMi } from "../tarayici/cikarici.js";
import { alintiyiVurgula } from "../tarayici/vurgula.js";

if (!globalThis.__tuzakAvcisiYuklendi) {
  globalThis.__tuzakAvcisiYuklendi = true;

  chrome.runtime.onMessage.addListener((mesaj, _gonderen, yanitla) => {
    try {
      if (mesaj?.tur === "cikar") {
        const sonuc = gorunurBloklariCikar(document);
        yanitla({ ...sonuc, tespit: sozlesmeSayfasiMi(document) });
      } else if (mesaj?.tur === "vurgula") {
        yanitla({ bulundu: alintiyiVurgula(document, mesaj.parcalar) });
      } else if (mesaj?.tur === "tespit") {
        yanitla(sozlesmeSayfasiMi(document));
      }
    } catch (h) {
      yanitla({ hata: String(h?.message ?? h) });
    }
  });

  // Otomatik yakalama: sayfa yüklendiğinde (ve SPA'larda içerik geç gelirse bir kez daha) tespit gönder.
  const bildir = () => {
    try {
      const tespit = sozlesmeSayfasiMi(document);
      chrome.runtime.sendMessage({ tur: "tespit", tespit, url: location.href }).catch(() => {});
      return tespit.sozlesmeMi;
    } catch {
      return false;
    }
  };
  if (!bildir()) setTimeout(bildir, 2500);
}
