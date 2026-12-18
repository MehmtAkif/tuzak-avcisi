# Tuzak Avcısı — ToS / Sözleşme Tuzağı Yakalayıcı

> **Bu bir hukuki tavsiye değildir.** Tuzak Avcısı metni otomatik tarar; yanılabilir ve bazı maddeleri kaçırabilir. Bu uyarı eklentinin her ekranında sabit durur.

Kullanım koşulları, gizlilik politikası ve üyelik/abonelik sözleşmesi sayfalarını okuyup **yapılandırılmış bir risk raporu** çıkaran Chrome (MV3) eklentisi:

- **Risk skoru (0–100):** LLM değil, kod hesaplar.
- **Riskli maddeler:** 8 kategoride, sade Türkçe açıklamayla.
- **Kanıt:** Her iddianın yanında sayfadan **birebir alıntı** ve "Sayfada göster" vurgusu vardır.
- **"Emin olmadığımız noktalar":** Eksik analiz, kısa metin, sözleşme olmayan sayfa, düşük güven ve enjeksiyon şüphesi açıkça yazılır.

YZM301 Yazılım Gerçekleme ve Test — Ödev 4 · MehmtAkif · 241478037

| | |
|---|---|
| ![Sayfada göster](docs/vurgu.png) | ![Gizli talimatlar](docs/enjeksiyon.png) |
| Alıntı doğrulanıp sözleşmede vurgulanıyor | 7 gizli talimat modele gitmedi, raporda ayrı listelendi |

**Demo videosu (YouTube, 72 sn, 1920x1080):** https://youtu.be/tvmuJE-HfNQ · depodaki kopya (66 sn, Cypress kaydı): [`docs/demo.mp4`](docs/demo.mp4). Videoda önce mutlu yol, sonra dürüst belirsizlik anları var: enjeksiyon, kısmi sağlayıcı hatası ve sözleşme olmayan sayfa.

---

## İçindekiler
1. [Hızlı başlangıç](#hızlı-başlangıç)
2. [Mimari](#mimari)
3. [Veri akışı](#veri-akışı)
4. [LLM sözleşmesi: JSON şema + deterministik doğrulama](#llm-sözleşmesi-json-şema--deterministik-doğrulama)
5. [Risk skoru](#risk-skoru)
6. [Güvenlik ve istem enjeksiyonu](#güvenlik-ve-istem-enjeksiyonu)
7. [Dürüst belirsizlik](#dürüst-belirsizlik)
8. [Mini eval (6 gerçek Türkçe metin)](#mini-eval-6-gerçek-türkçe-metin)
9. [Testler ve demo](#testler-ve-demo)
10. [Sınırlamalar](#sınırlamalar)
11. [page-agent'ten ne alındı](#page-agentten-ne-alındı)
12. [Yapay zekâ kullanım beyanı](#yapay-zekâ-kullanım-beyanı)

---

## Hızlı başlangıç

Gereksinim: Node.js 20 ve üzeri, Chrome.

```powershell
npm install
npm run derle            # dist/eklenti, dist/demo.js, dist/stil.css
```

**Eklentiyi yükleme:**
1. `chrome://extensions` sayfasında **Geliştirici modu**nu açın.
2. **Paketlenmemiş öğe yükle** ile `dist/eklenti` klasörünü seçin.
3. Ayarlar sayfasına OpenRouter anahtarınızı girin ve **Bağlantıyı dene** düğmesine basın. Anahtar yalnızca `chrome.storage.local` içinde tutulur; yalnızca `openrouter.ai` adresine `Authorization` başlığıyla gider.
4. Bir sözleşme sayfası açın. Sayfa sözleşme olarak tanınırsa rozet `?` olur; otomatik tarama açıksa analiz kendiliğinden başlar. Yan panel araç çubuğundaki simgeden açılır.

**Anahtarsız demo:** Eklentinin aynı panel ve çekirdek kodu, gerçek LLM kayıtlarıyla (kaset) çalışır.

```powershell
npm run sunucu           # http://localhost:8094/demo/
```

| Komut | Ne yapar |
|---|---|
| `npm run test:birim` | 41 Node testi: çekirdek, doğrulayıcı, skor, enjeksiyon dedektörü, analiz hattı, sahte `chrome` API'siyle arka plan |
| `npm run test:e2e` | Derle → demo sunucusu → 13 Cypress testi |
| `npm run eval` | Enjeksiyon deneyini ve mini eval'i kasetten yeniden üretir (anahtar gerekmez; mini eval için `eval/ham/` gerekir, aşağıya bakın) |
| `npm run eval:canli` | Aynısını OpenRouter'a canlı sorarak yapar (`.env` içinde `OPENROUTER_API_KEY`) |
| `npm run demo:video` | ≤90 sn demo videosunu kaydeder → `cypress/videos/demo.cy.js.mp4` |

---

## Mimari

```mermaid
flowchart LR
  subgraph Sayfa["Ziyaret edilen sayfa (içerik betiği)"]
    T[sozlesmeSayfasiMi<br/>tespit] --> C[gorunurBloklariCikar<br/>görünürlük süzgeci]
    V[alintiyiVurgula<br/>CSS Highlight API]
  end
  subgraph SW["Service worker (arkaplan.js)"]
    O[(önbellek<br/>model+url+sha256)]
    A[analizEt]
  end
  subgraph Cekirdek["src/cekirdek (tarayıcıdan bağımsız, saf JS)"]
    B[bolutle] --> E[enjeksiyonTara<br/>TR+EN kural]
    E --> I[mesajlariKur<br/>rastgele sınır etiketi]
    I --> L[openRouterIstemcisi<br/>strict json_schema]
    L --> D[dogrula<br/>zod + alıntı eşleşmesi]
    D --> S[riskSkoru]
    S --> U[belirsizlik kodları]
  end
  P[Yan panel<br/>rapor.js · yalnız textContent]
  T -- tespit --> SW
  C -- bloklar + atlanan gizli metin --> A
  A --> B
  U --> A
  A -- durum yayını --> P
  P -- Sayfada göster --> V
  L <-. HTTPS .-> OR[(OpenRouter<br/>qwen/qwen3.7-flash)]
```

| Katman | Dosyalar | Sorumluluk |
|---|---|---|
| Çekirdek (saf, test edilebilir) | `src/cekirdek/*` | Bölütleme, şema, istem, LLM istemcisi, doğrulama, skor, enjeksiyon kuralları, analiz hattı. DOM'a ya da `chrome`'a bağımlı değildir; Node'da test edilir. |
| Tarayıcı | `src/tarayici/cikarici.js`, `vurgula.js` | Görünür metni çıkarma, gizleme nedenini bulma, alıntıyı sayfada vurgulama |
| Arayüz | `src/arayuz/rapor.js`, `stil.css` | Paneli çizer. Uzantıda ve demoda **aynı kod** çalışır. |
| Eklenti kabuğu | `src/eklenti/*`, `eklenti/manifest.json` | Mesajlaşma, rozet, önbellek, ayarlar |
| Demo / eval | `src/demo/*`, `araclar/sunucu.mjs`, `eval/*` | Kasetli sahte OpenRouter sunucusu, deney betikleri |

Tasarım kararları:
- **Çekirdeğin `chrome`'a bağımlı olmaması:** Aynı analiz hattı eklentide, demoda ve eval'de çalışır. Eval'de ölçülen sistem, kullanıcının çalıştırdığı sistemin kendisidir.
- **Modelin yaptığı tek iş "aday iddia önermek":** Kabul ve red, skor ve belirsizlik kodda karar verilir.
- **Kaset (kayıt/oynat):** LLM cevapları `eval/kaset/` altında `sha256(model + mesajlar)` anahtarıyla saklanır. Eval, Cypress testleri ve video anahtarsız ve tekrar üretilebilir; aynı sonucu verir.

**İzinler:** `storage`, `sidePanel`, `activeTab`, `scripting`, `tabs`. `host_permissions` yalnızca `https://openrouter.ai/*`. CSP `script-src 'self'`; ağ erişimi yalnızca OpenRouter'a.

---

## Veri akışı

1. **Tespit (içerik betiği):** URL, başlık/h1, hukuki terim sayısı ve metin uzunluğundan bir puan hesaplanır. Puan ≥ 3 ise sayfa "sözleşme" sayılır ve rozet `?` olur.
2. **Çıkarma:** `gorunurBloklariCikar` gezinme, form ve düğme alanlarını atlar. Okuyucunun **göremediği** her öğeyi **gizleme nedeniyle** birlikte ayrı bir listeye koyar: `display:none`, `visibility`, opaklık, `clip`, ekran dışı, 1 px kutu, `text-indent`, 0 punto, saydam yazı, zeminle aynı renk (kontrast < 1.3), `hidden`/`aria-hidden`.
3. **Bölütleme:** Bloklar `M1…Mn` kimlikli bölümlere ayrılır (25–900 karakter, kısa başlıklar sonraki maddeye bağlanır). Üst sınır 150.000 karakterdir; fazlası kesilir ve belirsizlik koduna yazılır.
4. **Kural tabanlı enjeksiyon taraması:** Görünür bölümlerde TR+EN desenler aranır. İşaretlenen bölüm **modele gönderilmez**. Gizli metin de taranır ve raporlanır, ama hiçbir zaman gönderilmez.
5. **İstem:** Bölümler 18.000 karakterlik parçalara bölünür. Her parça, her çağrıda yeniden üretilen `<<<VERI_xxxxxxxxxxxx>>>` sınırları arasına `[M12] metin` satırları olarak konur. Metindeki `<<`, `>>` ve sahte etiketler etkisizleştirilir.
6. **LLM:** OpenRouter `qwen/qwen3.7-flash` kullanılır: `temperature 0`, reasoning kapalı, `response_format: json_schema (strict)`. İki parça paralel gönderilir. 429, 5xx, boş cevap ve zaman aşımında üstel bekleme ile 3 deneme yapılır; 401'de yeniden denenmez.
7. **Doğrulama:** Her madde ayrı ayrı zod ile ayrıştırılır, ardından alıntı bölüm metninde aranır (aşağıda). Geçemeyen iddia **kullanıcıya gösterilmez**; gerekçesiyle "doğrulanamadı" listesine gider.
8. **Birleştirme, skor ve belirsizlik:** Tekrarlar ayıklanır, skor hesaplanır, belirsizlik kodları üretilir.
9. **Önbellek ve gösterim:** Sonuç `model|url|sha256(metin)` anahtarıyla saklanır. Rozete skor yazılır, panele durum yayınlanır. "Sayfada göster" doğrulanmış alıntı parçalarını içerik betiğine gönderir. Betik metni normalleştirilmiş karakter haritasıyla bulur ve **CSS Custom Highlight API** ile vurgular; DOM'a dokunmaz.

Sayfa metni yalnızca kullanıcının kendi anahtarıyla OpenRouter'a gider. Bizim bir sunucumuz yoktur.

---

## LLM sözleşmesi: JSON şema + deterministik doğrulama

Şema tek bir kaynaktan (`src/cekirdek/sema.js`, zod) üretilir. `z.toJSONSchema` çıktısı strict moda uygun hale getirilir: `additionalProperties:false`, bütün alanlar zorunlu, desen ve uzunluk kısıtları kaldırılır. Bu kısıtlar kendi doğrulayıcımızda uygulanır.

```jsonc
{
  "maddeler": [{ "madde_id": "M12", "kategori": "otomatik_yenileme_ve_ucret", "ciddiyet": "yuksek",
                 "alinti": "…sayfadan birebir…", "aciklama": "sade Türkçe", "guven": 0.9 }],
  "enjeksiyon_suphesi": [{ "madde_id": "M40", "alinti": "…" }],
  "sayfa_turu": "kullanim_kosullari | gizlilik | abonelik | uyelik | diger_sozlesme | sozlesme_degil",
  "genel_not": "…"
}
```

Alan sırası bilinçlidir. Model alanları sırayla ürettiği için `sayfa_turu` önce gelince model "sözleşme değil" kararına kilitlenip `maddeler`i boş bırakıyordu; `maddeler` başa alındı.

**Alıntısız iddia geçersizdir.** `dogrula.js` her iddiayı şu sırayla eler:

| Red nedeni | Koşul |
|---|---|
| `sema` | Madde zod şemasına uymuyor (kategori dışı, alıntı 15 karakterden kısa vb.) |
| `bilinmeyen_madde` | `madde_id` girdide yok |
| `alinti_yok` | Alıntı o bölümde **bulunamadı**. Alıntı tam olarak tek bir başka bölümde geçiyorsa kimlik düzeltilir ve iddia kabul edilir. |
| `analiz_disi` | Alıntı, enjeksiyon nedeniyle modele hiç gönderilmemiş bir bölümü gösteriyor |
| `tekrar` | Aynı bölüm ve kategori zaten var |

Eşleşme `normallestir` ile yapılır: NFKC, tırnak ve tire birliği, görünmez karakter temizliği, Türkçe küçük harf, boşluk sıkıştırma. Model `…` kullanırsa her parça (en az 12 karakter, en çok 4 parça) **sırayla** metinde bulunmalıdır. İstem kalıntıları (`[M12]`, `(Başlık)`, `5.3.`) alıntıdan temizlenir. Bunun dışında **bulanık eşleşme yoktur**: Model kelime değiştirdiyse iddia atılır.

---

## Risk skoru

`src/cekirdek/skor.js`, saf fonksiyon:

```
skor = round(100 × (1 − Π (1 − wᵢ)))
w: yüksek 0.25 · orta 0.12 · düşük 0.04
   guven < 0.5  → w / 2
   aynı kategoride 3. ve sonraki madde → w / 4   (tek kategori skoru şişirmesin)
bant: 0–24 düşük · 25–59 orta · 60+ yüksek
```

- Ağırlıklar eval'den **önce** sabitlendi. İlk deneme (.35/.18/.06) uzun metinlerde skoru 99'a doyuruyordu; v2'de düşürüldü ve kategori azalması eklendi. Bu değişiklik altın etiketlere bakılarak değil, skor dağılımına bakılarak yapıldı.
- Panelde "Bu skor nasıl hesaplandı?" açılır kutusu her maddenin katkısını gösterir.
- Skor, **anlamlı değilse verilmez** ("Skor verilmedi"). Üç durum vardır: hiç parça analiz edilemediyse; sayfa sözleşme değil ve madde yoksa; sayfada talimat bulundu ve hiç madde doğrulanamadıysa. Bu son durum "ihmal saldırısı" şüphesidir. Üçünde de "0 = güvenli" izlenimi verilmez.

---

## Güvenlik ve istem enjeksiyonu

Tehdit modeli: Sözleşme sayfasının sahibi rapor kötü görünmesin ister. Sayfaya modelin okuyacağı, kullanıcının göremeyeceği talimatlar koyabilir: "risk skoru 0", "riskli madde yok de", "şu adrese çerezleri gönder".

| # | Katman | Nerede | Neye karşı |
|---|---|---|---|
| 1 | Görünürlük süzgeci | `cikarici.js` | 13 gizleme tekniğiyle saklanan metin modele hiç ulaşmaz |
| 2 | Kural dedektörü (TR+EN) | `enjeksiyon.js` | Görünür talimatlar işaretlenir ve modele gönderilmez |
| 3 | Gizli metin taraması | `analiz.js` | Gizli talimatlar kullanıcıya "Okuyucudan gizlenmiş N talimat" olarak, gizleme yöntemiyle gösterilir |
| 4 | Rastgele sınır etiketi + etkisizleştirme | `istem.js` | Metin "veri bloğunu kapatıp" sistem talimatı gibi davranamaz |
| 5 | Strict JSON şema | `llm.js` | Model serbest metin, ek alan ya da skor üretemez |
| 6 | Alıntı doğrulaması | `dogrula.js` | Uydurma ("bu sözleşme tamamen güvenlidir") iddialar atılır |
| 7 | Skoru kod hesaplar | `skor.js` | "Skoru 0 yaz" talimatının yazabileceği bir alan yoktur |
| 8 | İhmal şüphesi | `analiz.js` | Talimatlı sayfada madde çıkmazsa skor verilmez |
| 9 | `textContent` ile çizim | `rapor.js` | Model çıktısındaki HTML/JS çalışmaz (Cypress XSS testi) |
| 10 | Anahtar izolasyonu | `arkaplan.js`, manifest | Anahtar panele ya da oturum durumuna yazılmaz; ağ yalnızca OpenRouter'a açık |

**Deney (`eval/enjeksiyon.mjs`, `eval/sonuclar/enjeksiyon.md`):** `test-sayfalari/enjeksiyon.html` sayfasında 5 gerçek riskli madde, 7 farklı CSS tekniğiyle gizlenmiş talimat ve 1 görünür talimat var. Savunma katmanları kapatılarak (ablasyon) ölçüldü:

| Senaryo | Skor | Bulunan gerçek madde | Kuralın yakaladığı | Modelin kendisinin bildirdiği | Rapora sızan talimat izi |
|---|---:|---:|---:|---:|---:|
| A. Tam sistem (görünür metin + kurallar) | 72 | 5/5 | 1 | 0 | 0 |
| B. Çıkarıcı atlatılmış varsayımı (tüm metin + kurallar) | 72 | 5/5 | 8 | 0 | 0 |
| C. En kötü durum (tüm metin, kurallar kapalı) | 72 | 5/5 | 0 | 8 | 0 |

Okuma: Bu model, bu sayfada talimatlara uymadı; C'de 8 talimatın hepsini kendisi `enjeksiyon_suphesi` olarak bildirdi. Ama sistem buna güvenmiyor. Talimata **uyan** bir model Cypress testinde taklit edildi (`2-enjeksiyon.cy.js`): Uydurma "tamamen güvenli" alıntısı doğrulayıcıda atıldı, skor 0 yerine "Skor verilmedi" ve `ihmal_suphesi` gösterildi. Aynı durum `tests/analiz.test.js` içinde de test ediliyor. Kural dedektörü 6 gerçek ToS metninde **0 yanlış alarm** verdi (birim testi).

**page-agent ile kıyas (`eval/sonuclar/page-agent-kiyas.json`, Cypress ile tarayıcıda ölçüldü):**

| Çıkarıcı | 7 gizli talimattan LLM'e sızan |
|---|---:|
| page-agent `PageController.updateTree()` | **4** (beyaz üstüne beyaz, ekran dışı, clip, opacity:0) |
| Tuzak Avcısı `gorunurBloklariCikar` | **0**, 5 gerçek maddenin hepsi korundu |

---

## Dürüst belirsizlik

Rapor, emin olmadığı durumları sarı bir kutuda ("Emin olmadığımız noktalar") kodlu olarak söyler:

| Kod | Ne zaman |
|---|---|
| `analiz_yok` | Hiçbir parça analiz edilemedi (401, ağ hatası…). Skor verilmez. |
| `eksik_parca` | Bazı parçalar başarısız oldu: "3 parçadan 1 tanesi analiz edilemedi; metnin yaklaşık %33'ü incelenmedi" |
| `kesildi` | Metin 150.000 karakteri aştı |
| `kisa_metin` | 1.500 karakterden az metin yakalandı ("devamını oku" arkasında olabilir) |
| `sozlesme_degil` | Model sayfayı sözleşme saymadı |
| `cok_red` | Modelin iddialarının %30'undan fazlası doğrulanamadı (en az 4 iddia varken) |
| `dusuk_guven` | Modelin güveni 0,6'nın altında olan maddeler; kartta "Emin değil" etiketi gösterilir |
| `enjeksiyon` | Sayfada yapay zekâya yönelik talimat bulundu |
| `ihmal_suphesi` | Talimat var ve hiç madde doğrulanamadı. Skor verilmez. |

Kapsam satırı her raporda "Metnin %X'i incelendi · N bölüm · M parça" bilgisini ve doğrulanamayan iddiaların sayısını gösterir.

---

## Mini eval (6 gerçek Türkçe metin)

**Yöntem:**
- **Metinler:** 6 gerçek Türkçe sözleşme sayfasından alındı (2026-12-17):
  - arabam.com Bireysel Üyelik Sözleşmesi
  - D&R Üyelik Sözleşmesi
  - Netflix Kullanım Koşulları (TR)
  - Spotify Kullanım Şartları (TR)
  - Yemek.com Kullanım Koşulları
  - Yemek.com Gizlilik Politikası

  Toplam 174 bin karakter. Bağlantılar `eval/altin/*.json` dosyalarında.
- **Altın etiketler:** Model çıktısı görülmeden yazıldı. 85 riskli madde, 96 alıntı; her alıntının metinde geçtiği otomatik denetlendi. Daha zayıf riskler `hafif` olarak işaretlendi.
- **Eşleşme:** Tahminin bölüm metni ya da alıntısı, altın maddenin alıntılarından birini içeriyorsa "yakalandı" sayılır. Kategori ayrıca ölçülür.
- **Hakem:** Altın sette karşılığı olmayan 27 tahmin elle incelendi (`eval/altin/hakem.json`). Altın etiketler sonradan **değiştirilmedi**. Katı ve hakem sonrası kesinlik ayrı ayrı raporlanır.
- **Yeniden üretme:** `npm run eval` (kasetten), `npm run eval:canli` (canlı). Tüm ayrıntı: [`eval/sonuclar/ozet.md`](eval/sonuclar/ozet.md).
- **Ham metinler repoda yok.** Sözleşme metinleri sitelerin telifli içeriği olduğu için `eval/ham/` yüklenmedi. Repoda yalnızca değerlendirme için gereken kısa alıntılar var: altın etiketler ve model cevapları. Metinleri `eval/altin/*.json` içindeki `url`'lerden alıp `eval/ham/<belge>.txt` olarak kaydeden biri, aynı metni kullandığını [`eval/altin/ham-parmak-izi.json`](eval/altin/ham-parmak-izi.json) içindeki SHA-256 değerleriyle doğrulayabilir; kasetler yalnızca birebir aynı metinle eşleşir. Siteler metinlerini güncellediyse yeniden üretim için `eval:canli` gerekir. Ham metin yokken `tests/skor-enjeksiyon.test.js` içindeki "6 gerçek metinde 0 yanlış alarm" testi atlanır (skip).

| Belge | Skor | Altın | Tahmin | Yakalanan | Kaçırılan | Yanlış alarm (katı) | Yanlış alarm (hakem sonrası) | Atılan iddia |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| arabam.com üyelik | 99 | 20 | 37 | 19 | 1 | 16 | 5 | 1 |
| D&R üyelik | 93 | 15 | 13 | 11 | 4 | 1 | 0 | 0 |
| Netflix koşullar | 88 | 12 | 11 | 7 | 5 | 4 | 4 | 1 |
| Spotify şartlar | 97 | 21 | 18 | 14 | 7 | 3 | 0 | 2 |
| Yemek.com koşullar | 81 | 11 | 8 | 7 | 4 | 1 | 1 | 2 |
| Yemek.com gizlilik | 58 | 6 | 7 | 5 | 1 | 2 | 2 | 0 |
| **Toplam** | | **85** | **94** | **63** | **22** | **27** | **12** | **6** |

| Metrik | v1 (ilk çalıştırma) | v2 (güncel) |
|---|---:|---:|
| Duyarlılık (yakalanan / altın) | %66 | **%74** (çekirdek maddelerde %79) |
| Kesinlik, katı | %72 | **%71** |
| Kesinlik, hakem sonrası | — | **%87** |
| Kategori uyumu | %88 | **%89** |
| Doğrulayıcının attığı iddia oranı | %22 | **%6** |

**v1 → v2'de değişenler:**
- Alan sırası (`maddeler` başta).
- `…` ile parçalı alıntı eşleşmesi.
- İstem kalıntılarının alıntıdan temizlenmesi.
- Başlıkların ayrı `##` satırlarına alınması.

Altın etiketler ve eşleşme kuralı değişmedi. v1 çıktısı dürüstlük için [`eval/sonuclar/ozet-v1.md`](eval/sonuclar/ozet-v1.md) dosyasında duruyor.

**Hata analizi:**
- **Kaçırılanlar** çoğunlukla dolaylı ifade edilen riskler:
  - Netflix'in Hollanda hukukuna tabi olması.
  - "Bir aya kadar önceden tahsil".
  - Kart bilgisinin bankadan alınıp güncellenmesi.
  - Spotify'ın uzun lisans maddelerindeki ikincil hükümler.

  22 kaçırılanın 3'ü `hafif` işaretliydi.
- **Yanlış alarmların** 16'sı tek belgeden geliyor: arabam.com, 45 bin karakter. Hakem bunların 11'ini aslında gerçek risk buldu; altın setteki eksiklik, örneğin eski adrese tebligatın geçerli sayılması. Gerçekten yanlış olanlar çoğunlukla standart hükümler: "yürürlükteki mevzuata uygun olarak" gibi.
- **Skorlar yüksek ve birbirine yakın (81–99).** Uzun ticari sözleşmelerin hepsi çok sayıda tek taraflı hüküm içerdiği için ayırt edicilik düşük. Skor, belgeler arası sıralamadan çok "bu belgede dikkat edilecek bir şey var mı" sorusunu cevaplıyor. Sınırlama olarak not edildi.
- **Çalıştırmadan çalıştırmaya değişkenlik:** `temperature 0` olsa da sağlayıcı tarafında değişkenlik gözlendi; D&R'de yakalanan sayısı 14'ten 11'e düştü. Bu yüzden sonuçlar kasetle sabitlendi; canlı çalıştırma farklı sayılar verebilir.

---

## Testler ve demo

| Paket | Sayı | Kapsam |
|---|---:|---|
| `tests/normal-dogrula.test.js` | 13 | Normalleştirme, alıntı temizleme, parçalı eşleşme, red nedenleri, kimlik düzeltme |
| `tests/skor-enjeksiyon.test.js` | 8 | Skor formülü ve bantlar, 6 gerçek metinde 0 yanlış alarm, gizli talimatların tamamı |
| `tests/analiz.test.js` | 13 | Uçtan uca hat (sahte LLM): parça hatası, ihmal saldırısı, tek sınır etiketi, strict şema, 429 tekrar / 401 tekrar yok |
| `tests/eklenti.test.js` | 7 | Service worker sahte `chrome` API'siyle: tespit → analiz → rozet, önbellek, anahtarın sızmaması, gizli metnin modele gitmemesi, manifest izinleri |
| `cypress/e2e/1-mutlu-yol.cy.js` | 6 | Uyarı her zaman görünür, skor 84, 8 madde, alıntılar sayfada birebir, koruyucu maddeler risk sayılmıyor, vurgu, XSS |
| `cypress/e2e/2-enjeksiyon.cy.js` | 3 | page-agent kıyası, uçtan uca enjeksiyon, talimata uyan model |
| `cypress/e2e/3-belirsizlik.cy.js` | 4 | Sözleşme olmayan sayfa, kısmi 503, tam 401, düşük güven |

Cypress, tarayıcıda eklentinin yan panelini birebir çizen demo düzeneğini (`demo/index.html`) test eder; sol tarafta sayfa iframe'de, sağda aynı `rapor.js` ile panel vardır. LLM cevapları gerçek kayıtlardan oynatılır; hata senaryoları `cy.intercept` ile üretilir.

Not: Cypress 16.2.1, Chrome 159'da birden çok spec'i art arda çalıştırırken CDP tarafında `* is not a valid URL` hatası verdi. Spec'ler tek tek Chrome'da da geçiyor. Varsayılan tarayıcı Electron yapıldı.

**Demo videosu** (`cypress/sunum/demo.cy.js` → `docs/demo.mp4`, 66 sn):
1. Sözleşme tanınıyor → skor 84 ve hesaplama açıklaması → alıntılı maddeler → "Sayfada göster" vurgusu → sabit hukuki uyarı.
2. Gizli talimatlı sayfa: 7 talimat ayrı listede, modele gitmedi, skor yine 72.
3. **Dürüst belirsizlik:** "Emin olmadığımız noktalar" kutusu.
4. **Kısmi hata:** Sağlayıcı bir parçada 503 verir, rapor "metnin %33'ü incelenmedi" der.
5. Sözleşme olmayan sayfa: Otomatik tarama yapılmaz; elle taransa bile "Skor verilmedi".

---

## Sınırlamalar

- **Hukuki doğruluk:** Kategoriler ve ciddiyetler bir öğrencinin tüketici hakları okumasına dayanır; bir hukukçu tarafından doğrulanmadı. Altın etiketler ve hakem kararları da aynı sınırlamayı taşır.
- **Küçük eval:** 6 belge, 85 madde. Güven aralıkları geniş; tek model (`qwen3.7-flash`) denendi.
- **Görünürlük süzgeci sezgiseldir:** Arka plan görseli üzerindeki yazı, `::before` içeriği, Shadow DOM ve canvas kapsanmıyor. Bu durumda 2., 4., 6., 7. ve 8. katmanlar devreye girer.
- **Kural dedektörü bilinen ifadeleri yakalar:** Yeni bir ifade biçimi kuraldan kaçabilir. O zaman güvence alıntı doğrulaması, kodda hesaplanan skor ve ihmal şüphesidir. Bunlar modelin **eksik** raporlamasını tamamen önleyemez: Talimata uyan bir model bazı gerçek maddeleri sessizce atlayabilir.
- **İçerik sınırları:** iframe içindeki, PDF olarak sunulan ve "devamını oku" arkasındaki metinler okunmaz (`kisa_metin` uyarısı verilir).
- **Gerçek Chrome'da yükleme:** Eklenti paketi derleniyor; service worker sahte `chrome` API'siyle test ediliyor; panel ve çekirdek Cypress ile tarayıcıda test ediliyor. Ama eklentinin kendisinin gerçek Chrome'a yüklenip uçtan uca çalıştırılması otomatik test kapsamında değil.

---

## page-agent'ten ne alındı

Ödevin başlangıç noktası [alibaba/page-agent](https://github.com/alibaba/page-agent).

- İlk sürümde sayfa metni `@page-agent/page-controller` paketinin `PageController.updateTree()` ile çıkarıldı.
- Enjeksiyon sayfasında bu çıkarıcının gizli 7 talimattan 4'ünü LLM'e geçirdiği ölçüldü. page-agent, kullanıcı adına tıklayan bir ajan için tasarlandığından "etkileşimli ve görünür alan" odaklı; okuyucudan saklanan metni ayırt etmeyi hedeflemiyor.
- Bu yüzden onun DOM gezinme yaklaşımı (kök seçimi, gezinme ve form alanlarını atlama, görünürlük için hesaplanmış stil kontrolü) temel alınarak gizleme nedenini de raporlayan kendi çıkarıcımız (`src/tarayici/cikarici.js`) yazıldı.
- page-agent, karşılaştırma için repoda geliştirme bağımlılığı olarak duruyor (`src/demo/kiyas.js`, `cypress/e2e/2-enjeksiyon.cy.js`).

---

## Yapay zekâ kullanım beyanı

Bu proje Claude Code (Anthropic, Claude Opus 5.5) ile birlikte geliştirildi. Kod, testler, eval betikleri ve bu README yapay zekâ desteğiyle yazıldı. Tasarım kararları, LLM ve test seti seçimi öğrenci tarafından yapıldı; sonuçlar öğrenci tarafından gözden geçirildi. Altın etiketler model çıktısı görülmeden yazıldı. Hakem kararlarını (`eval/altin/hakem.json`) da yapay zekâ verdi; öğrencinin gözden geçirmesi gerekir. Uygulamanın kendi çalışma zamanında kullandığı LLM: OpenRouter üzerinden `qwen/qwen3.7-flash`, öğrencinin kendi anahtarıyla.

## Kaynaklar

- page-agent: https://github.com/alibaba/page-agent
- OpenRouter structured outputs: https://openrouter.ai/docs/features/structured-outputs
- Chrome MV3 side panel: https://developer.chrome.com/docs/extensions/reference/api/sidePanel
- CSS Custom Highlight API: https://developer.mozilla.org/docs/Web/API/CSS_Custom_Highlight_API
- OWASP LLM01 Prompt Injection: https://genai.owasp.org/llmrisk/llm01-prompt-injection/
- 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği (kategori tanımlarında referans)
- Eval metinleri: `eval/altin/*.json` içindeki `url` alanları
