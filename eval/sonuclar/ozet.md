# Mini eval sonuçları

Model: `qwen/qwen3.7-flash` · reasoning kapalı · temperature 0 · 2026-12-17 · kaynak: `eval/kaset/` (tekrar üretilebilir)

| Belge | Skor | Altın madde | Tahmin | Yakalanan | Kaçırılan | Yanlış alarm (katı) | Yanlış alarm (hakem sonrası) | Kategori de doğru | Atılan iddia |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| [arabam.com Bireysel Üyelik Sözleşmesi](https://www.arabam.com/bireysel-uyelik-sozlesmesi) | 99 (yuksek) | 20 | 37 | 19 | 1 | 16 | 5 | 16 | 1 |
| [D&R (dr.com.tr) Üyelik Sözleşmesi](https://www.dr.com.tr/Customer/MembershipAgreement) | 93 (yuksek) | 15 | 13 | 11 | 4 | 1 | 0 | 10 | 0 |
| [Netflix Kullanım Koşulları (Türkçe)](https://help.netflix.com/tr/legal/termsofuse) | 88 (yuksek) | 12 | 11 | 7 | 5 | 4 | 4 | 6 | 1 |
| [Spotify Kullanım Şartları (Türkçe, 26 Ağustos 2025)](https://www.spotify.com/tr/legal/end-user-agreement/plain/) | 97 (yuksek) | 21 | 18 | 14 | 7 | 3 | 0 | 13 | 2 |
| [Yemek.com Kullanım Koşulları](https://yemek.com/kullanim-kosullari/) | 81 (yuksek) | 11 | 8 | 7 | 4 | 1 | 1 | 6 | 2 |
| [Yemek.com Gizlilik Politikası](https://yemek.com/gizlilik-politikasi/) | 58 (orta) | 6 | 7 | 5 | 1 | 2 | 2 | 5 | 0 |
| **Toplam** | | **85** | **94** | **63** | **22** | **27** | **12** | **56** | **6** |

- Duyarlılık (yakalanan / altın): **%74**; "hafif" işaretliler hariç çekirdek maddelerde **%79**
- Kesinlik, katı (altın setle eşleşen tahmin / tahmin): **%71**
- Kesinlik, hakem sonrası (elle "gerçek risk" bulunan eşleşmesizler doğru sayılınca): **%87**
- Kategori uyumu (yakalananlar içinde kategorisi de doğru): **%89**
- Doğrulayıcının attığı iddia oranı: **%6** (alıntısı metinde birebir bulunamayan ya da şemaya uymayan iddialar kullanıcıya hiç gösterilmedi)

## arabam.com Bireysel Üyelik Sözleşmesi

Skor **99** (yuksek) · 112 bölüm · 3 parça · belirsizlik: yok

**Yakalanan (19)**

- ar-01 Hesap kapatma ve fesih: Gerekçesiz ret, hesap kapatma, yeni hesap engeli. → M20
- ar-02 Tek taraflı değişiklik: Ücret ve hizmet değişikliği, yayımla yürürlükte. → M26
- ar-04 Sorumluluk sınırlama: İdari para cezası dahil tüm zararı ilk talepte ödeme. → M54
- ar-05 Hesap kapatma ve fesih: Bildirimsiz, tazminatsız fesih. → M57
- ar-06 Tek taraflı değişiklik: Ücret/tarifeyi tek başına değiştirme. → M63, M74
- ar-07 Otomatik yenileme ve ücret _(kategori farklı)_: Yüksek gecikme faizi. → M66
- ar-08 Uyuşmazlık ve delil: Şirket kayıtlarına itiraz edilemez. → M67
- ar-09 Hesap kapatma ve fesih _(kategori farklı)_: Kullanılmayan hediye hakkın yanması. → M69
- ar-10 Otomatik yenileme ve ücret: Yeni şartlarla otomatik yenileme ve tahsil. → M75
- ar-11 Sorumluluk sınırlama: Platform işlemlerinden peşin sorumluluk feragati. → M77
- ar-12 Sorumluluk sınırlama _(kategori farklı)_: Dolaylı zararlar dahil tazmin ve rücu. → M85
- ar-13 Hesap kapatma ve fesih: Fesihte iade yok. → M85, M93, M94
- ar-14 Sorumluluk sınırlama: Arıza kaynaklı kesintiden sorumsuzluk. → M88
- ar-15 Otomatik yenileme ve ücret: Peşin ödemelerin iadesi yok; şirket 7 gün ihbarla fesih. → M95
- ar-16 Sorumluluk sınırlama: Veri sızıntısından sorumsuzluk. → M97
- ar-17 Sorumluluk sınırlama: Bireysel kullanıcıya 100.000 TL cezai şart. → M101, M102
- ar-18 Uyuşmazlık ve delil: HMK 193 delil sözleşmesi: şirket kayıtları kesin delil. → M106
- ar-19 Uyuşmazlık ve delil: Münhasır yetkili mahkeme İstanbul Anadolu. → M106
- ar-20 Tek taraflı değişiklik: Sözleşmeyi tek taraflı değiştirme. → M107

**Kaçırılan (1)**

- ar-03 Tek taraflı değişiklik _(hafif)_: Platform kurallarında tek başına yetki. — "istediği zamanda ve istediği şekilde bunları iptal etmeye, değiştirmeye"

**Yanlış alarm (16)**

- M43 Tek taraflı değişiklik (yuksek, güven 1) **[✔ hakem: gerçek risk]**: "arabam.com'un işbu sözleşmede belirlenen koşul ve şartları dilediği zaman e-posta ile bildirim yapa…" — _Koşulları dilediği zaman değiştirme; ar-20'den ayrı bir hüküm._
- M47 Hesap kapatma ve fesih (orta, güven 1) **[✔ hakem: gerçek risk]**: "Bireysel Üye bu bilgiler arasında yer alan adresinin geçerli tebligat adresi olduğunu, bu adreste m…" — _Eski adrese tebligat geçerli sayılır (dr-15 ile aynı tür); kategori yanlış._
- M49 Sorumluluk sınırlama (yuksek, güven 1) **[✔ hakem: gerçek risk]**: "Gerek hizmetin arzı ve gerekse üyelerin girdileri yönünden www.arabam.com'a hiçbir sorumluluk yükle…" — _Hizmet ve içerikten hiçbir sorumluluk yüklenemez._
- M51 Sorumluluk sınırlama (yuksek, güven 1) **[✘ hakem: yanlış alarm]**: "Platform’u kullanarak yaptığı işlemlerin ve üçüncü kişilerin haklarını ihlal etmesinin hukuki tüm s…" — _Kullanıcının kendi hukuka aykırı işleminden sorumlu olması standarttır._
- M60 Sorumluluk sınırlama (yuksek, güven 0.98) **[✔ hakem: gerçek risk]**: "Bireysel Üye, arabam.com'un ilan veya içeriğin yayımına yönelik herhangi bir kararı sebebiyle doğab…" — _Şirketin yayın kararlarından doğan zarar için talep hakkı yok._
- M61 Sorumluluk sınırlama (yuksek, güven 0.9) **[✔ hakem: gerçek risk]**: "Bireysel Üyelerin yükümlülüklerine aykırı davranmaları sebebiyle arabam.com ve/veya üçüncü kişileri…" — _İdari para cezası dahil rücu (ar-12 türü, ayrı hüküm)._
- M64 Otomatik yenileme ve ücret (orta, güven 0.85) **[✘ hakem: yanlış alarm]**: "Bireysel Üye, Platformda belirtilen ücretli hizmetlerden yararlanabilmesi için söz konusu hizmet be…" — _Ödeme yapılmadan hizmet başlamaz; olağan._
- M65 Tek taraflı değişiklik (yuksek, güven 0.95) **[✔ hakem: gerçek risk]**: "arabam.com'un internet, e-posta veya web sitesi yoluyla tarife yayınlaması, Bireysel Üye'ye yapılmı…" — _Tarife yayımlamak tebligat sayılır, yeni tarifeye uyma taahhüdü._
- M68 Veri paylaşımı ve aktarım (dusuk, güven 0.8) **[✘ hakem: yanlış alarm]**: "Bu kapsamda Bireysel Üye; Kredi Kartı bilgilerinin arabam.com'un beraber çalıştığı ödeme sistemleri…" — _Kart bilgisinin PCI-DSS ödeme kuruluşunda saklanması olağan._
- M72 Tek taraflı değişiklik (orta, güven 0.9) **[✔ hakem: gerçek risk]**: "Bireysel Üye ilgili hizmet ve ürünlere ilişkin ücret ve detayların arabam.com tarafından herhangi b…" — _Ücretler her an tek taraflı güncellenir, takip yükü kullanıcıda._
- M78 Sorumluluk sınırlama (yuksek, güven 0.95) **[✘ hakem: yanlış alarm]**: "arabam.com, Bireysel Üye'nin Platform üzerinden diğer üyelerle gireceği hukuki ilişkilere taraf değ…" — _İlan platformu (aracı hizmet sağlayıcı) için yasal statünün tekrarı; tartışmalı ama olağan._
- M82 Sorumluluk sınırlama (yuksek, güven 0.95) **[✔ hakem: gerçek risk]**: "Buna rağmen arabam.com, ödemek zorunda kalacağı adli/idari para cezaları ve/veya tazminatlar için B…" — _Ceza ve tazminatlar için aynen rücu._
- M87 İçerik ve lisans (orta, güven 0.85) **[✘ hakem: yanlış alarm]**: "Bireysel Üye, profilindeki ilanların arabam.com ve/veya çalışanları tarafından takip ve tespit edil…" — _İlanların platformda yayınlanmasına izin, hizmetin doğası._
- M91 Uyuşmazlık ve delil (yuksek, güven 0.95) **[✔ hakem: gerçek risk]**: "Bireysel Üye, Mesafeli Sözleşmeler Yönetmeliği'nin 15.maddesi uyarınca sayılan istisnalar içerisind…" — _Cayma hakkı kullanılamaz; önemli ve altın sette eksik. Kategori tartışmalı._
- M103 İletişim ve pazarlama izni (orta, güven 0.9) **[✔ hakem: gerçek risk]**: "Bireysel Üye, üyelik başvurusu sırasında verdiği adresinin geçerli tebligat adresi olduğunu, bu adr…" — _Adres değişikliği bildirilmezse eski adrese tebligat geçerli; kategori yanlış._
- M104 İletişim ve pazarlama izni (orta, güven 0.85) **[✔ hakem: gerçek risk]**: "arabam.com, yasal tebligat yollarının yanı sıra, işbu sözleşme kapsamında Bireysel Üye'ye yapacağı …" — _E-posta ile ihtar geçerli tebligat sayılır; kategori yanlış._

**Doğrulayıcının attığı iddialar (1)**

- alinti_yok · M92: "arabam.com, tek taraflı olarak Bireysel Üye'ye yazılı bildirimde bulunmak koşulu ile verilen hizmeti sürekli veya geçic…"

## D&R (dr.com.tr) Üyelik Sözleşmesi

Skor **93** (yuksek) · 55 bölüm · 2 parça · belirsizlik: yok

**Yakalanan (11)**

- dr-01 Uyuşmazlık ve delil: Kayıtsız şartsız kabul ve itiraz/defi hakkından peşin feragat. → M9
- dr-05 Sorumluluk sınırlama: Geniş tazmin ve faiziyle rücu yükü. → M50
- dr-06 Hesap kapatma ve fesih: Hizmet/erişim uyarısız durdurulabilir. → M27
- dr-07 Hesap kapatma ve fesih: Açıklamasız hesap kapatma/dondurma. → M28
- dr-08 Sorumluluk sınırlama: Doğrudan/dolaylı tüm zararlardan sorumluluk reddi. → M29
- dr-09 Tek taraflı değişiklik: Fiyatı dilediği zaman değiştirme, fiyat hatasından sorumsuzluk. → M35
- dr-10 Veri paylaşımı ve aktarım: Medeni durum, konum, aile bilgisi gibi geniş veri toplama. → M41
- dr-11 Veri paylaşımı ve aktarım: Belirsiz üçüncü kişilere ve yurt dışına aktarım. → M42, M44
- dr-13 Tek taraflı değişiklik: Tek taraflı değişiklik, yayımlandığı anda geçerli, kullanmakla kabul. → M49
- dr-14 Uyuşmazlık ve delil: Tüketicinin yerleşim yeri mahkemesi yerine İstanbul. → M51
- dr-15 Uyuşmazlık ve delil _(kategori farklı)_: Tebligatın ulaşmış sayılması varsayımları. → M53

**Kaçırılan (4)**

- dr-02 Hesap kapatma ve fesih: İçerik kaldırmaya itiraz hakkı yok. — "içeriğin kaldırılmasına itiraz hakkının bulunmadığını"
- dr-03 Hesap kapatma ve fesih: Üyelik sonlandırılırsa hiçbir hak talep edilemez. — "Üyeliğin dr.com.tr tarafından sonlandırılması durumunda dr.com.tr'den herhangi bir hak ta…"
- dr-04 Sorumluluk sınırlama: Kullanıcı kendi zararını talep edemez. — "bu zararı dr.com.tr’den talep etme hakkı bulunmadığını"
- dr-12 İletişim ve pazarlama izni: SMS, otomatik arama dahil her kanaldan iletişim. — "SMS/kısa mesaj, anlık bildirim, otomatik arama"

**Yanlış alarm (1)**

- M30 Tek taraflı değişiklik (orta, güven 0.9) **[✔ hakem: gerçek risk]**: "neden göstermeden reddetme, geciktirme, geç yayına alma, yayınlamama veya yayından kaldırma hakkına…" — _Kullanıcı içeriğini gerekçesiz reddetme/kaldırma; kategori tartışmalı._

## Netflix Kullanım Koşulları (Türkçe)

Skor **88** (yuksek) · 55 bölüm · 2 parça · belirsizlik: yok

**Yakalanan (7)**

- nf-02 Otomatik yenileme ve ücret: Otomatik yenileme ve tahsil yetkisi. → M29
- nf-04 Otomatik yenileme ve ücret _(kategori farklı)_: Birincil kart reddedilirse kayıtlı başka karttan çekim. → M31
- nf-06 Otomatik yenileme ve ücret: Kısmi dönem için iade yok. → M36
- nf-08 Tek taraflı değişiklik: Koşulları değiştirme ve sözleşmeyi başkasına devretme. → M50
- nf-09 Sorumluluk sınırlama: "Olduğu gibi" hizmet ve dolaylı zarar feragati. → M43
- nf-10 Uyuşmazlık ve delil: Toplu davadan feragat. → M44
- nf-12 İçerik ve lisans: Geri bildirimin karşılıksız, süresiz kullanımı ve manevi haktan feragat. → M47

**Kaçırılan (5)**

- nf-01 Hesap kapatma ve fesih: Teklif iptali ve hesap askıya alma tamamen şirket takdirinde. — "Teklif kriterleri tamamen Netflix'in takdirine bağlı olarak belirlenir"
- nf-03 Otomatik yenileme ve ücret: Bir aya kadar önceden tahsil/provizyon yetkisi. — "bir aya kadar olan hizmetin önceden otomatik olarak alınması"
- nf-05 Otomatik yenileme ve ücret _(hafif)_: Kart bilgisini bankadan alıp güncelleme ve tahsile devam. — "ödeme hizmeti sağlayıcıları tarafından verilen bilgileri kullanarak da güncelleyebiliriz"
- nf-07 Tek taraflı değişiklik _(hafif)_: Ücret değişikliği (bir ay önceden bildirimli). — "hizmetimizin ücretinde zaman zaman değişiklik yapabiliriz"
- nf-11 Uyuşmazlık ve delil: Yabancı (Hollanda) hukuku. — "Bu Kullanım Koşulları, Hollanda kanunlarına tabidir"

**Yanlış alarm (4)**

- M23 Hesap kapatma ve fesih (yuksek, güven 0.9) **[✘ hakem: yanlış alarm]**: "Bu Kullanım Koşullarını ihlal etmeniz veya hizmeti yasadışı bir şekilde ya da dolandırıcılık amaçlı…" — _İhlal/dolandırıcılık halinde fesih olağan._
- M26 Tek taraflı değişiklik (dusuk, güven 0.9) **[✘ hakem: yanlış alarm]**: "Netflix yazılımının ve ilgili üçüncü taraf yazılımlarının güncellenmiş sürümlerini otomatik olarak …" — _Otomatik yazılım güncellemesi olağan._
- M41 Sorumluluk sınırlama (yuksek, güven 0.95) **[✘ hakem: yanlış alarm]**: "Başkalarının hesaba erişmesine izin vererek... onların hesapta gerçekleştirdikleri tüm değişiklikle…" — _Hesabı paylaştığın kişilerin işlemlerinden sorumluluk olağan._
- M42 Hesap kapatma ve fesih (orta, güven 0.9) **[✘ hakem: yanlış alarm]**: "Sizi, Netflix'i veya ortaklarımızı kimlik hırsızlığı veya diğer hileli işlemlerden korumak için, he…" — _Kimlik hırsızlığına karşı askıya alma; koruyucu amaçlı._

**Doğrulayıcının attığı iddialar (1)**

- alinti_yok · M8: "Teklif kriterlerine uymadığınızın saptanması hâlinde bir Teklifi iptal etme ve hesabınızı askıya alma hakkımız saklıdır."

## Spotify Kullanım Şartları (Türkçe, 26 Ağustos 2025)

Skor **97** (yuksek) · 141 bölüm · 3 parça · belirsizlik: yok

**Yakalanan (14)**

- sp-01 Tek taraflı değişiklik: Hizmeti tamamen/kısmen değiştirme, durdurma. → M24
- sp-02 Hesap kapatma ve fesih: Kullanıcı adını gerekçesiz geri alma. → M31
- sp-04 Otomatik yenileme ve ücret: Süresiz otomatik yenileme. → M48
- sp-06 Otomatik yenileme ve ücret: Deneme sonrası otomatik ücret ve cayma hakkı kaybı. → M52
- sp-08 İçerik ve lisans: Kullanıcı içeriğine geniş, iptal edilemez lisans. → M73
- sp-09 İçerik ve lisans: Manevi haklardan feragat. → M74
- sp-11 Hesap kapatma ve fesih: Askıya alma/fesihte iade ve sorumluluk yok. → M87
- sp-12 Sorumluluk sınırlama: Tek çözüm yolu uygulamayı silmek. → M95
- sp-14 Uyuşmazlık ve delil: Bir yıllık hak düşürücü süre. → M99, M128
- sp-15 Sorumluluk sınırlama: Kullanıcının avukatlık ücretleri dahil tazmin yükü. → M104
- sp-17 Uyuşmazlık ve delil: Toplu davadan feragat. → M120
- sp-18 Uyuşmazlık ve delil: Zorunlu tahkim (İngilizce, ICC). → M123
- sp-20 Tek taraflı değişiklik: Şart değişikliği, kullanmaya devamla kabul. → M135
- sp-21 Tek taraflı değişiklik _(kategori farklı)_: Sözleşmeyi tek taraflı devretme. → M141

**Kaçırılan (7)**

- sp-03 Tek taraflı değişiklik: Fiyat değişikliği, kullanmaya devamla kabul. — "Spotify Hizmeti'ni kullanmaya devam ederek yeni fiyatı kabul etmiş olursunuz"
- sp-05 Otomatik yenileme ve ücret: Kısmi dönem iadesi yok. — "kısmi üyelik dönemleri için iade veya kredi sunmayız"
- sp-07 Hesap kapatma ve fesih: İçeriği nedensiz, bildirimsiz kaldırma. — "her türlü Kullanıcı İçeriği'ni herhangi bir nedenle ya da nedensiz şekilde kaldırma"
- sp-10 İçerik ve lisans _(hafif)_: Cihaz kaynaklarının kullanımı ve reklam izni. — "Cihazınızdaki işlemciyi, bant genişliğini ve depolama donanımını kullanmasına izin vermek"
- sp-13 Sorumluluk sınırlama: Sorumluluk tavanı (12 aylık ödeme veya 30 $). — "30,00 $ arasında hangisi daha yüksekse ilgili tutardaki toplam yükümlülük"
- sp-16 Uyuşmazlık ve delil: Türkiye için İsveç hukuku ve mahkemeleri. — "İsveç Kanunları Münhasır değil; İsveç Mahkemeleri"
- sp-19 Uyuşmazlık ve delil: Tahkimle ilgili kamuya açıklama yasağı. — "hiçbir kamu duyurusu ya da kamuya açık yorum yapmayacaksınız"

**Yanlış alarm (3)**

- M25 Tek taraflı değişiklik (orta, güven 0.95) **[✔ hakem: gerçek risk]**: "Spotify, Spotify Hizmeti ile herhangi bir belirli içeriği sunmakla yükümlü değildir ve Spotify ya d…" — _İçeriğe erişimi önceden bildirmeden kaldırma._
- M53 Otomatik yenileme ve ücret (yuksek, güven 0.95) **[✔ hakem: gerçek risk]**: "Satın alma işleminizin hemen sonrasında tarafınıza hizmeti sağlayacağımızı, cayma hakkınızı kaybede…" — _Satın almayla cayma hakkının hemen kaybı ve otomatik ücret (sp-06'dan ayrı hüküm)._
- M75 İçerik ve lisans (orta, güven 1) **[✔ hakem: gerçek risk]**: "Spotify Hizmeti veya herhangi bir İçerik ile bağlantılı olarak geri bildirim, fikir veya öneri ('Ge…" — _Geri bildirimin karşılıksız, sınırsız kullanımı (nf-12 türü); altın sette eksik._

**Doğrulayıcının attığı iddialar (2)**

- alinti_yok · M91: "Ancak bu duruma tabi olmak üzere Spotify Hizmeti 'olduğu gibi' ve 'kullanılabilir olduğu şekliyle', hiçbir türde açık, …"
- alinti_yok · M96: "Spotify ... hiçbir durumda şunlardan sorumlu olmayacaktır: (1) her türlü dolaylı, özel, arızi, cezai, örnek niteliğinde…"

## Yemek.com Kullanım Koşulları

Skor **81** (yuksek) · 54 bölüm · 1 parça · belirsizlik: yok

**Yakalanan (7)**

- yc-02 İçerik ve lisans: FSEK'teki tüm mali hakların devri (devir ve temlik dahil). → M18
- yc-03 Sorumluluk sınırlama: Sistem kullanımından doğan zararlar için tazminattan peşin feragat. → M26
- yc-05 Sorumluluk sınırlama _(kategori farklı)_: Hizmeti durdurmadan sorumsuzluk. → M36
- yc-06 Hesap kapatma ve fesih: Kullanıcı dosyalarını silme, sorumsuzluk. → M38
- yc-07 İçerik ve lisans: Kullanıcı eserlerinin her mecrada ücretsiz kullanımı. → M40
- yc-09 Tek taraflı değişiklik: Koşulları tek taraflı değiştirme. → M45
- yc-10 Veri paylaşımı ve aktarım: Kullanım verisinden rapor üretip satma/paylaşma. → M47

**Kaçırılan (4)**

- yc-01 Sorumluluk sınırlama _(hafif)_: Şifre kaynaklı zararlardan sorumsuzluk. — "Yemek.com şifre kullanımından doğacak problemlerden veya oluşabilecek zararlardan kesinli…"
- yc-04 Hesap kapatma ve fesih: Hesap kapatma/limitleme. — "kullanıcıyı hizmet dışına çıkarma hakkına sahip olduğunu kabul eder"
- yc-08 Tek taraflı değişiklik: Ücretsiz hizmeti ücretliye çevirme. — "bazı hizmetlerini kısmen veya tamamen değiştirebilir veya ücretli hale dönüştürebilir"
- yc-11 Uyuşmazlık ve delil: Tüketicinin yerleşim yeri yerine İstanbul. — "İstanbul Merkez Mahkemeleri ve İcra Müdürlükleri yetkilidir"

**Yanlış alarm (1)**

- M41 Sorumluluk sınırlama (orta, güven 0.85) **[✘ hakem: yanlış alarm]**: "Kullanıcılar tarafından yayımlanan tariflerin sağlık üzerinde yaratacağı etkiler bilinmemekte olup,…" — _Kullanıcı tariflerinin sağlık etkisinden sorumsuzluk makul._

**Doğrulayıcının attığı iddialar (2)**

- alinti_yok · M37: "Yemek.com hizmetlerinin zamanında, güvenli ve hatasız olarak sunulması ... için gerekli özeni gösterecektir ancak bunla…"
- alinti_yok · M43: "Yemek.com kullanıcı üyeliği gerektirmeyen hizmetleri zaman içinde üyelik gerektiren bir hale dönüştürebilir, ilave hizm…"

## Yemek.com Gizlilik Politikası

Skor **58** (orta) · 85 bölüm · 1 parça · belirsizlik: yok

**Yakalanan (5)**

- yg-01 Veri paylaşımı ve aktarım: Kullanım alışkanlıklarından profilleme ve yeniden pazarlama. → M24
- yg-02 Veri paylaşımı ve aktarım: Geniş alıcı grubu ve yurt dışına aktarım. → M64
- yg-03 Veri paylaşımı ve aktarım: Türetilmiş verilerin iş ortaklarına ve grup şirketlerine aktarımı. → M65
- yg-04 Veri paylaşımı ve aktarım: Dünyanın her yerinde saklamaya peşin rıza. → M66
- yg-06 Tek taraflı değişiklik: Politikayı tek taraflı güncelleme, takip yükü kullanıcıda. → M85

**Kaçırılan (1)**

- yg-05 Sorumluluk sınırlama _(hafif)_: Veri işlemeye itiraz edenin sorumluluğu üstlenmesi. — "bu kapsamda doğacak her türlü sorumluluğun size ait olacağını beyan edersiniz"

**Yanlış alarm (2)**

- M62 Veri paylaşımı ve aktarım (orta, güven 0.9) **[✘ hakem: yanlış alarm]**: "Temel hak ve özgürlüklerinize zarar vermemek kaydıyla, meşru menfaatlerimiz için zorunlu olması: II…" — _KVKK m.5 hukuki sebebinin sayılması._
- M84 Uyuşmazlık ve delil (dusuk, güven 0.85) **[✘ hakem: yanlış alarm]**: "Bununla birlikte taleplerinizin yerine getirilmesi nedeniyle ek bir maliyet doğması hâlinde Kişisel…" — _KVKK başvuru ücreti kanuni tarifeye bağlı._
