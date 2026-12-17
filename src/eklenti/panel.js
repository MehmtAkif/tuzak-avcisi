// Yan panel: etkin sekmenin durumunu gösterir. Mantık yok; arka plana mesaj atar, gelen durumu çizer.
import { ciz } from "../arayuz/rapor.js";

const kok = document.getElementById("kok");
let sekmeId = null;

async function etkinSekme() {
  const [s] = await chrome.tabs.query({ active: true, currentWindow: true });
  return s?.id ?? null;
}

const olay = {
  analizEt: () => chrome.runtime.sendMessage({ tur: "analiz", sekmeId, zorla: true }),
  goster: async (m) => {
    const r = await chrome.runtime.sendMessage({ tur: "goster", sekmeId, parcalar: m.alinti_parcalari });
    if (!r?.bulundu) alert("Bu alıntı sayfada artık bulunamadı (sayfa değişmiş olabilir).");
  },
  ayarlar: () => chrome.runtime.openOptionsPage(),
};

async function yenile() {
  sekmeId = await etkinSekme();
  if (sekmeId === null) return;
  const durum = await chrome.runtime.sendMessage({ tur: "durum-iste", sekmeId });
  ciz(kok, durum ?? { asama: "bos" }, olay);
}

chrome.runtime.onMessage.addListener((m) => {
  if (m?.tur === "durum" && m.sekmeId === sekmeId) ciz(kok, m.durum, olay);
});
chrome.tabs.onActivated.addListener(yenile);
chrome.tabs.onUpdated.addListener((id, d) => id === sekmeId && d.status === "complete" && yenile());
yenile();
