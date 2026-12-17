import { openRouterIstemcisi, VARSAYILAN_MODEL, VARSAYILAN_ADRES } from "../cekirdek/llm.js";

const $ = (id) => document.getElementById(id);

async function yukle() {
  const a = await chrome.storage.local.get(["anahtar", "model", "adres", "otomatik"]);
  $("anahtar").value = a.anahtar ?? "";
  $("model").value = a.model || VARSAYILAN_MODEL;
  $("adres").value = a.adres || VARSAYILAN_ADRES;
  $("otomatik").checked = a.otomatik ?? true;
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await chrome.storage.local.set({
    anahtar: $("anahtar").value.trim(),
    model: $("model").value.trim() || VARSAYILAN_MODEL,
    adres: $("adres").value.trim() || VARSAYILAN_ADRES,
    otomatik: $("otomatik").checked,
  });
  $("durum").textContent = "Kaydedildi.";
});

$("dene").addEventListener("click", async () => {
  $("durum").textContent = "Deneniyor…";
  try {
    const cagir = openRouterIstemcisi({ anahtar: $("anahtar").value.trim(), model: $("model").value.trim() || VARSAYILAN_MODEL, adres: $("adres").value.trim() || VARSAYILAN_ADRES, deneme: 1 });
    const r = await cagir([{ role: "user", content: "Boş bir rapor döndür: maddeler boş, sayfa_turu sozlesme_degil." }]);
    $("durum").textContent = `Bağlantı çalışıyor (${r.model}).`;
  } catch (h) {
    $("durum").textContent = `Olmadı: ${h.message}`;
  }
});

$("temizle").addEventListener("click", async () => {
  await chrome.storage.local.remove("raporOnbellegi");
  $("durum").textContent = "Önbellek temizlendi.";
});

yukle();
