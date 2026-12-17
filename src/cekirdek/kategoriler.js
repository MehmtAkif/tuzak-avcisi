// Sabit risk sınıflandırması. LLM yalnızca bu kimliklerden birini seçebilir (JSON şemasında enum).
// Altın etiketler (eval/altin/*.json) de aynı kimlikleri kullanır.

export const KATEGORILER = Object.freeze({
  tek_tarafli_degisiklik: {
    ad: "Tek taraflı değişiklik",
    tanim: "Şirket koşulları, ücretleri veya hizmeti bildirimsiz ya da tek taraflı değiştirebilir.",
  },
  otomatik_yenileme_ve_ucret: {
    ad: "Otomatik yenileme ve ücret",
    tanim: "Otomatik yenileme, deneme sonrası ücretlendirme, fiyat artışı, iade yapılmaması.",
  },
  hesap_kapatma_fesih: {
    ad: "Hesap kapatma ve fesih",
    tanim: "Şirket hesabı gerekçesiz/bildirimsiz kapatabilir, askıya alabilir; içerik, puan veya bakiye kaybı.",
  },
  sorumluluk_sinirlama: {
    ad: "Sorumluluk sınırlama",
    tanim: "Şirketin zarardan sorumluluğunu sınırlaması/reddetmesi ya da tazmin yükünü kullanıcıya yüklemesi.",
  },
  veri_paylasimi_ve_aktarim: {
    ad: "Veri paylaşımı ve aktarım",
    tanim: "Kişisel verilerin üçüncü kişilerle paylaşımı, yurt dışına aktarımı, reklam/profilleme amaçlı kullanımı.",
  },
  icerik_ve_lisans: {
    ad: "İçerik ve lisans",
    tanim: "Kullanıcının içeriği, adı veya görüntüsü üzerinde şirkete geniş, süresiz ya da devredilebilir hak tanınması.",
  },
  uyusmazlik_ve_delil: {
    ad: "Uyuşmazlık ve delil",
    tanim: "Tahkim, yabancı hukuk/mahkeme, toplu davadan feragat, şirket kayıtlarının kesin delil sayılması.",
  },
  iletisim_ve_pazarlama_izni: {
    ad: "İletişim ve pazarlama izni",
    tanim: "Sözleşmeyi kabul etmekle ticari ileti, SMS/e-posta pazarlaması veya arama izni verilmiş sayılması.",
  },
});

export const KATEGORI_KIMLIKLERI = Object.freeze(Object.keys(KATEGORILER));
