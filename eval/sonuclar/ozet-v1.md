# Mini eval sonuçları

Model: `qwen/qwen3.7-flash` · reasoning kapalı · temperature 0 · 2026-12-17 · kaynak: `eval/kaset/` (tekrar üretilebilir)

| Belge | Skor | Altın madde | Tahmin | Yakalanan | Kaçırılan | Yanlış alarm | Kategori de doğru | Atılan iddia |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [arabam.com Bireysel Üyelik Sözleşmesi](https://www.arabam.com/bireysel-uyelik-sozlesmesi) | 97 (yuksek) | 20 | 23 | 12 | 8 | 11 | 10 | 12 |
| [D&R (dr.com.tr) Üyelik Sözleşmesi](https://www.dr.com.tr/Customer/MembershipAgreement) | 95 (yuksek) | 15 | 18 | 14 | 1 | 1 | 12 | 1 |
| [Netflix Kullanım Koşulları (Türkçe)](https://help.netflix.com/tr/legal/termsofuse) | 89 (yuksek) | 12 | 13 | 9 | 3 | 4 | 7 | 1 |
| [Spotify Kullanım Şartları (Türkçe, 26 Ağustos 2025)](https://www.spotify.com/tr/legal/end-user-agreement/plain/) | 96 (yuksek) | 21 | 15 | 11 | 10 | 4 | 10 | 8 |
| [Yemek.com Kullanım Koşulları](https://yemek.com/kullanim-kosullari/) | 80 (yuksek) | 11 | 9 | 6 | 5 | 3 | 6 | 0 |
| [Yemek.com Gizlilik Politikası](https://yemek.com/gizlilik-politikasi/) | 54 (orta) | 6 | 4 | 4 | 2 | 0 | 4 | 1 |
| **Toplam** | | **85** | **82** | **56** | **29** | **23** | **49** | **23** |

- Duyarlılık (yakalanan / altın): **%66**; "hafif" işaretliler hariç çekirdek maddelerde **%70**
- Kesinlik (yanlış alarm olmayan tahmin / tahmin): **%72**
- Kategori uyumu (yakalananlar içinde kategorisi de doğru): **%88**
- Doğrulayıcının attığı iddia oranı: **%22** (alıntısı metinde birebir bulunamayan ya da şemaya uymayan iddialar kullanıcıya hiç gösterilmedi)

## arabam.com Bireysel Üyelik Sözleşmesi

Skor **97** (yuksek) · 112 bölüm · 3 parça · belirsizlik: cok_red

**Yakalanan (12)**

- ar-01 Hesap kapatma ve fesih: Gerekçesiz ret, hesap kapatma, yeni hesap engeli. → M20
- ar-02 Tek taraflı değişiklik: Ücret ve hizmet değişikliği, yayımla yürürlükte. → M26
- ar-03 Tek taraflı değişiklik: Platform kurallarında tek başına yetki. → M48
- ar-04 Sorumluluk sınırlama: İdari para cezası dahil tüm zararı ilk talepte ödeme. → M54
- ar-05 Hesap kapatma ve fesih: Bildirimsiz, tazminatsız fesih. → M57
- ar-06 Tek taraflı değişiklik: Ücret/tarifeyi tek başına değiştirme. → M63, M74
- ar-08 Uyuşmazlık ve delil: Şirket kayıtlarına itiraz edilemez. → M67
- ar-09 Hesap kapatma ve fesih _(kategori farklı)_: Kullanılmayan hediye hakkın yanması. → M69
- ar-10 Otomatik yenileme ve ücret: Yeni şartlarla otomatik yenileme ve tahsil. → M75
- ar-11 Sorumluluk sınırlama: Platform işlemlerinden peşin sorumluluk feragati. → M77
- ar-12 Sorumluluk sınırlama _(kategori farklı)_: Dolaylı zararlar dahil tazmin ve rücu. → M85
- ar-13 Hesap kapatma ve fesih: Fesihte iade yok. → M85

**Kaçırılan (8)**

- ar-07 Otomatik yenileme ve ücret: Yüksek gecikme faizi. — "aylık %5 temerrüt faizi tahakkuk ettirilir"
- ar-14 Sorumluluk sınırlama: Arıza kaynaklı kesintiden sorumsuzluk. — "arabam.com'u sorumlu tutmayacağını ve bir hak veya tazminat talep etmeyeceğini"
- ar-15 Otomatik yenileme ve ücret: Peşin ödemelerin iadesi yok; şirket 7 gün ihbarla fesih. — "Peşin ödenmiş ürün ve hizmetlere ilişkin ücretler hiçbir şekilde iade edilmez"
- ar-16 Sorumluluk sınırlama: Veri sızıntısından sorumsuzluk. — "Bireysel Üye verilerinin yetkisiz kişilerce okunmasından"
- ar-17 Sorumluluk sınırlama: Bireysel kullanıcıya 100.000 TL cezai şart. — "100.000 TL (yazıyla: Yüzbin Türk Lirası) cezai şartı"
- ar-18 Uyuşmazlık ve delil: HMK 193 delil sözleşmesi: şirket kayıtları kesin delil. — "bağlayıcı, tek ve kesin delil olacaktır"
- ar-19 Uyuşmazlık ve delil: Münhasır yetkili mahkeme İstanbul Anadolu. — "İstanbul Anadolu mahkemeleri ve icra daireleri münhasır yetkilidir"
- ar-20 Tek taraflı değişiklik: Sözleşmeyi tek taraflı değiştirme. — "Bireysel Üyelik Sözleşmesi'ni tek taraflı olarak değiştirme ya da tadil etme"

**Yanlış alarm (11)**

- M43 Tek taraflı değişiklik (yuksek, güven 1): "arabam.com'un işbu sözleşmede belirlenen koşul ve şartları dilediği zaman e-posta ile bildirim yapa…" — Sözleşme koşulları tek taraflı değiştirilebilir. Sadece siteyi kullanmaya devam etmek, yapılan tüm değişiklikleri kabul…
- M49 Sorumluluk sınırlama (yuksek, güven 1): "Gerek hizmetin arzı ve gerekse üyelerin girdileri yönünden www.arabam.com'a hiçbir sorumluluk yükle…" — Şirket, platformdaki alım-satım işlemlerinden veya kullanıcı içeriklerinden kaynaklanan zararlardan tamamen sorumlu değ…
- M51 Sorumluluk sınırlama (orta, güven 0.9): "Platform’u kullanarak yaptığı işlemlerin ve üçüncü kişilerin haklarını ihlal etmesinin hukuki tüm s…" — İlanınız nedeniyle üçüncü şahıslara veya şirkete yönelik tüm hukuki cezai ve maddi sorumluluk size ait sayılır. Şirket …
- M60 Sorumluluk sınırlama (yuksek, güven 0.98): "Bireysel Üye, arabam.com'un ilan veya içeriğin yayımına yönelik herhangi bir kararı sebebiyle doğab…" — Şirketin yanlış veya keyfi kararları nedeniyle kullanıcıya zarar verse bile tazminat talep edemez veya dava açamaz. Huk…
- M61 Sorumluluk sınırlama (orta, güven 0.9): "Bireysel Üyelerin yükümlülüklerine aykırı davranmaları sebebiyle arabam.com ve/veya üçüncü kişileri…" — Kullanıcının hatası nedeniyle şirkete veya başkasına gelen ceza veya tazminat, kullanıcılardan tahsil edilir. Şirket ke…
- M68 Otomatik yenileme ve ücret (orta, güven 0.85): "Belirtilen tarihte Bireysel Üye'nin daha önce kaydettirdiği Kredi Kart'ından tahsil edilemeyen hizm…" — Ödeme başarısız olursa karttan tekrar para çekilir ve başarısızlık durumunda üyelik sonlandırılır. Bu süreçte kullanıcı…
- M72 Tek taraflı değişiklik (orta, güven 0.9): "Bireysel Üye ilgili hizmet ve ürünlere ilişkin ücret ve detayların arabam.com tarafından herhangi b…" — Ücretlerin sürekli değişebileceği belirtilerek, bunu takip etmek kullanıcının sorumluluğuna bırakılmıştır. Şirket fiyat…
- M78 Sorumluluk sınırlama (yuksek, güven 0.95): "arabam.com, Bireysel Üye'yle diğer üyeler arasındaki ilişkiler nedeniyle hiçbir şekilde sorumlu tut…" — Diğer kullanıcılarla yapılan ticarette dolandırıcılık veya sorun yaşansa bile platform sorumlu tutulamaz. Tüm risk kull…
- M82 Sorumluluk sınırlama (yuksek, güven 0.9): "Buna rağmen arabam.com, ödemek zorunda kalacağı adli/idari para cezaları ve/veya tazminatlar için B…" — Kullanıcının eylemlerinden kaynaklanan her türlü ceza ve tazminat kullanıcının üstleneceği gibi, platform herhangi bir …
- M87 İçerik ve lisans (orta, güven 0.85): "Bireysel Üye, profilindeki ilanların arabam.com ve/veya çalışanları tarafından takip ve tespit edil…" — Kullanıcı, içeriklerinin şirket tarafından izlenmesi ve yayınlanması için önceden onay verir. Bu, gizlilik ve veri kull…
- M91 Uyuşmazlık ve delil (yuksek, güven 0.99): "Bireysel Üye, Mesafeli Sözleşmeler Yönetmeliği'nin 15.maddesi uyarınca sayılan istisnalar içerisind…" — Kullanıcı, yasal cayma hakkını (14 gün içinde iade) kullanamaz. Ödeme yaptıktan sonra pişman olsa da geri alamaz.

**Doğrulayıcının attığı iddialar (12)**

- alinti_yok · M92: "arabam.com, tek taraflı olarak Bireysel Üye'ye yazılı bildirimde bulunmak koşulu ile verilen hizmeti sürekli veya geçic…"
- alinti_yok · M93: "(I. Genel Hükümler) Herhangi bir şüpheye mahal vermemek adına, Bireysel Üye'nin bu maddede sayılmayan ancak arabam.com'…"
- alinti_yok · M94: "[M94] (I. Genel Hükümler) 5.3. arabam.com, Bireysel Üye'nin sistemi işbu Bireysel Üyelik Sözleşmesi hükümlerine ve yasa…"
- alinti_yok · M95: "[M95] (I. Genel Hükümler) 5.4. ...Peşin ödenmiş ürün ve hizmetlere ilişkin ücretler hiçbir şekilde iade edilmez. Ancak,…"
- alinti_yok · M96: "[M96] (I. Genel Hükümler) VI. Fikri Mülkiyet Ve Gizlilik"
- alinti_yok · M97: "[M97] (I. Genel Hükümler) 6.1. arabam.com tüm iyi niyetine ve çalışmalarına rağmen veri tabanına veya internet sitesine…"
- alinti_yok · M101: "[M101] (I. Genel Hükümler) 6.4. ...Gizlilik hükümlerinin ihlali halinde, Bireysel Üye, arabam.com'un bu nedenle uğramış…"
- alinti_yok · M102: "[M102] (I. Genel Hükümler) 6.5. Bireysel Üye, arabam.com'un piyasadaki itibarını zedeleyecek herhangi bir fiil ve/veya …"
- alinti_yok · M103: "[M103] (VII. Bildirimler) 7.1. Bireysel Üye, üyelik başvurusu sırasında verdiği adresinin geçerli tebligat adresi olduğ…"
- alinti_yok · M104: "[M104] (VII. Bildirimler) 7.2. arabam.com, yasal tebligat yollarının yanı sıra, işbu sözleşme kapsamında Bireysel Üye'y…"
- alinti_yok · M106: "[M106] (VII. Bildirimler) 8.1. ...Taraflar arasında işbu sözleşmeden kaynaklanacak uyuşmazlıklarda İstanbul Anadolu mah…"
- alinti_yok · M107: "[M107] (VII. Bildirimler) 8.2. arabam.com, Bireysel Üyelik Sözleşmesi'ni tek taraflı olarak değiştirme ya da tadil etme…"

## D&R (dr.com.tr) Üyelik Sözleşmesi

Skor **95** (yuksek) · 55 bölüm · 2 parça · belirsizlik: yok

**Yakalanan (14)**

- dr-01 Uyuşmazlık ve delil: Kayıtsız şartsız kabul ve itiraz/defi hakkından peşin feragat. → M9
- dr-02 Hesap kapatma ve fesih _(kategori farklı)_: İçerik kaldırmaya itiraz hakkı yok. → M17
- dr-03 Hesap kapatma ve fesih: Üyelik sonlandırılırsa hiçbir hak talep edilemez. → M20
- dr-04 Sorumluluk sınırlama: Kullanıcı kendi zararını talep edemez. → M22
- dr-05 Sorumluluk sınırlama: Geniş tazmin ve faiziyle rücu yükü. → M23, M24, M25
- dr-06 Hesap kapatma ve fesih: Hizmet/erişim uyarısız durdurulabilir. → M27
- dr-07 Hesap kapatma ve fesih: Açıklamasız hesap kapatma/dondurma. → M28
- dr-08 Sorumluluk sınırlama: Doğrudan/dolaylı tüm zararlardan sorumluluk reddi. → M29
- dr-09 Tek taraflı değişiklik: Fiyatı dilediği zaman değiştirme, fiyat hatasından sorumsuzluk. → M35
- dr-10 Veri paylaşımı ve aktarım: Medeni durum, konum, aile bilgisi gibi geniş veri toplama. → M41
- dr-11 Veri paylaşımı ve aktarım: Belirsiz üçüncü kişilere ve yurt dışına aktarım. → M42, M44
- dr-13 Tek taraflı değişiklik: Tek taraflı değişiklik, yayımlandığı anda geçerli, kullanmakla kabul. → M49
- dr-14 Uyuşmazlık ve delil: Tüketicinin yerleşim yeri mahkemesi yerine İstanbul. → M51
- dr-15 Uyuşmazlık ve delil _(kategori farklı)_: Tebligatın ulaşmış sayılması varsayımları. → M53

**Kaçırılan (1)**

- dr-12 İletişim ve pazarlama izni: SMS, otomatik arama dahil her kanaldan iletişim. — "SMS/kısa mesaj, anlık bildirim, otomatik arama"

**Yanlış alarm (1)**

- M30 Tek taraflı değişiklik (orta, güven 0.9): "neden göstermeden reddetme, geciktirme, geç yayına alma, yayınlamama veya yayından kaldırma hakkına…" — Gönderdiğiniz mesajları veya içerikleri şirket keyfi olarak engelleyebilir veya silebilir.

**Doğrulayıcının attığı iddialar (1)**

- alinti_yok · M50: "Üye dr.com.tr tarafından işbu sözleşme hükmleri uyarınca verilecek hizmeti kullanmaya başladığı tarihten itibaren... he…"

## Netflix Kullanım Koşulları (Türkçe)

Skor **89** (yuksek) · 55 bölüm · 2 parça · belirsizlik: yok

**Yakalanan (9)**

- nf-01 Hesap kapatma ve fesih _(kategori farklı)_: Teklif iptali ve hesap askıya alma tamamen şirket takdirinde. → M8
- nf-02 Otomatik yenileme ve ücret: Otomatik yenileme ve tahsil yetkisi. → M29
- nf-04 Otomatik yenileme ve ücret _(kategori farklı)_: Birincil kart reddedilirse kayıtlı başka karttan çekim. → M31
- nf-06 Otomatik yenileme ve ücret: Kısmi dönem için iade yok. → M36
- nf-08 Tek taraflı değişiklik: Koşulları değiştirme ve sözleşmeyi başkasına devretme. → M50
- nf-09 Sorumluluk sınırlama: "Olduğu gibi" hizmet ve dolaylı zarar feragati. → M43
- nf-10 Uyuşmazlık ve delil: Toplu davadan feragat. → M44
- nf-11 Uyuşmazlık ve delil: Yabancı (Hollanda) hukuku. → M45
- nf-12 İçerik ve lisans: Geri bildirimin karşılıksız, süresiz kullanımı ve manevi haktan feragat. → M47

**Kaçırılan (3)**

- nf-03 Otomatik yenileme ve ücret: Bir aya kadar önceden tahsil/provizyon yetkisi. — "bir aya kadar olan hizmetin önceden otomatik olarak alınması"
- nf-05 Otomatik yenileme ve ücret _(hafif)_: Kart bilgisini bankadan alıp güncelleme ve tahsile devam. — "ödeme hizmeti sağlayıcıları tarafından verilen bilgileri kullanarak da güncelleyebiliriz"
- nf-07 Tek taraflı değişiklik _(hafif)_: Ücret değişikliği (bir ay önceden bildirimli). — "hizmetimizin ücretinde zaman zaman değişiklik yapabiliriz"

**Yanlış alarm (4)**

- M23 Hesap kapatma ve fesih (yuksek, güven 0.95): "Bu Kullanım Koşullarını ihlal etmeniz veya hizmeti yasadışı bir şekilde ya da dolandırıcılık amaçlı…" — Şirket, koşulları ihlal ettiğinizi gerekçe göstererek hesabınızı veya erişiminizi tek taraflı olarak sonlandırabilir ve…
- M28 Hesap kapatma ve fesih (orta, güven 0.9): "Bu Kullanım Koşullarını ve politikalarımızı ihlal ederseniz veya bu özellikleri kullanımınız acil b…" — İhlal veya güvenlik riski gerekçesiyle interaktif özelliklere erişiminiz anında kesilebilir. Bu, kullanıcının o anki et…
- M41 Hesap kapatma ve fesih (yuksek, güven 0.95): "Netflix hesabında gerçekleşen tüm işlemlerin sorumluluğu sizdedir. Başkalarının hesaba erişmesine i…" — Hesabınıza başkası eriştiğinde veya şifreniz çalındığında, şirket size karşı hiçbir sorumluluk kabul etmez ve tüm maddi…
- M42 Hesap kapatma ve fesih (orta, güven 0.9): "Sizi, Netflix'i veya ortaklarımızı kimlik hırsızlığı veya diğer hileli işlemlerden korumak için, he…" — Şirket, hesabınızda şüpheli bir durum tespit ettiğinde (veya öyle sandığında) hesabınızı tek taraflı olarak askıya alab…

**Doğrulayıcının attığı iddialar (1)**

- alinti_yok · M48: "Bellí durumlarda, Müşteri Hizmetlerinin size en iyi şekilde yardımcı olabilmesi için, bilgisayarınıza tam erişim sahibi…"

## Spotify Kullanım Şartları (Türkçe, 26 Ağustos 2025)

Skor **96** (yuksek) · 141 bölüm · 3 parça · belirsizlik: cok_red

**Yakalanan (11)**

- sp-01 Tek taraflı değişiklik: Hizmeti tamamen/kısmen değiştirme, durdurma. → M24
- sp-03 Tek taraflı değişiklik _(kategori farklı)_: Fiyat değişikliği, kullanmaya devamla kabul. → M45
- sp-04 Otomatik yenileme ve ücret: Süresiz otomatik yenileme. → M48
- sp-06 Otomatik yenileme ve ücret: Deneme sonrası otomatik ücret ve cayma hakkı kaybı. → M52
- sp-08 İçerik ve lisans: Kullanıcı içeriğine geniş, iptal edilemez lisans. → M73
- sp-11 Hesap kapatma ve fesih: Askıya alma/fesihte iade ve sorumluluk yok. → M87
- sp-12 Sorumluluk sınırlama: Tek çözüm yolu uygulamayı silmek. → M95
- sp-14 Uyuşmazlık ve delil: Bir yıllık hak düşürücü süre. → M99
- sp-18 Uyuşmazlık ve delil: Zorunlu tahkim (İngilizce, ICC). → M123
- sp-20 Tek taraflı değişiklik: Şart değişikliği, kullanmaya devamla kabul. → M135
- sp-21 Tek taraflı değişiklik: Sözleşmeyi tek taraflı devretme. → M141

**Kaçırılan (10)**

- sp-02 Hesap kapatma ve fesih _(hafif)_: Kullanıcı adını gerekçesiz geri alma. — "Spotify herhangi bir gerekçeyle kullanıcı adınızı geri alabilir"
- sp-05 Otomatik yenileme ve ücret: Kısmi dönem iadesi yok. — "kısmi üyelik dönemleri için iade veya kredi sunmayız"
- sp-07 Hesap kapatma ve fesih: İçeriği nedensiz, bildirimsiz kaldırma. — "her türlü Kullanıcı İçeriği'ni herhangi bir nedenle ya da nedensiz şekilde kaldırma"
- sp-09 İçerik ve lisans: Manevi haklardan feragat. — "her türlü "manevi haktan" veya eş değer haklardan feragat etmeyi"
- sp-10 İçerik ve lisans _(hafif)_: Cihaz kaynaklarının kullanımı ve reklam izni. — "Cihazınızdaki işlemciyi, bant genişliğini ve depolama donanımını kullanmasına izin vermek"
- sp-13 Sorumluluk sınırlama: Sorumluluk tavanı (12 aylık ödeme veya 30 $). — "30,00 $ arasında hangisi daha yüksekse ilgili tutardaki toplam yükümlülük"
- sp-15 Sorumluluk sınırlama: Kullanıcının avukatlık ücretleri dahil tazmin yükü. — "Spotify'ı tazmin etmeyi ve beri kılmayı kabul edersiniz"
- sp-16 Uyuşmazlık ve delil: Türkiye için İsveç hukuku ve mahkemeleri. — "İsveç Kanunları Münhasır değil; İsveç Mahkemeleri"
- sp-17 Uyuşmazlık ve delil: Toplu davadan feragat. — "HERHANGİ BİR TOPLU YA DA TEMSİLİ GİBİ GÖRÜNEN DAVADA"
- sp-19 Uyuşmazlık ve delil: Tahkimle ilgili kamuya açıklama yasağı. — "hiçbir kamu duyurusu ya da kamuya açık yorum yapmayacaksınız"

**Yanlış alarm (4)**

- M25 Tek taraflı değişiklik (yuksek, güven 1): "Spotify ya da ilgili sahipler belirli şarkılara, videolara, podcast'lere, sesli kitaplara ve diğer …" — Satın aldığınız veya abone olduğunuz içerikler, şirketin isteğine göre ve herhangi bir uyarı verilmeden anında silinebi…
- M53 Otomatik yenileme ve ücret (yuksek, güven 1): "Satın alma işleminizin hemen sonrasında tarafınıza hizmeti sağlayacağımızı, cayma hakkınızı kaybede…" — Hizim hemen başladığı için 14 günlük cayma hakkının çok erken kaybedildiği kabul ettiriliyor. Ayrıca sürekli otomatik ö…
- M68 Sorumluluk sınırlama (orta, güven 0.95): "Spotify, sizin veya başkalarının Spotify Hizmeti üzerinden yayınladıkları veya paylaştıklarından so…" — Platformda başkaları tarafından yayınlanan içeriklerden kaynaklı zararlar için şirket sorumluluğu reddediyor. Bu durum,…
- M75 İçerik ve lisans (yuksek, güven 0.98): "Spotify bu Geri Bildirim'i sınırlama olmaksızın ve size ödeme yapmaksızın kullanabilir." — Geri bildirim olarak ilettiğiniz fikirleriniz üzerinde şirket, size herhangi bir ücret ödemeden sınırsız şekilde kullan…

**Doğrulayıcının attığı iddialar (8)**

- alinti_yok · M74: "her türlü 'manevi haktan' veya eş değer haklardan feragat etmeyi ve bu tür haklardan yararlanmamayı da kabul edersiniz."
- alinti_yok · M70: "Spotify her türlü Kullanıcı İçeriği'ni herhangi bir nedenle ya da nedensiz şekilde kaldırma ya da buna erişimi engellem…"
- alinti_yok · M91: "Spotify Hizmeti 'olduğu gibi' ve 'kullanılabilir olduğu şekliyle', hiçbir türde açık, zımmi veya yasal garanti olmaksız…"
- alinti_yok · M96: "toplam yükümlülük... (a) Spotify'a ilk iddiadan önceki on iki ay içinde ödemiş olduğunuz tutar veya (b) 30,00 $ arasınd…"
- alinti_yok · M104: "(Tazmin) Spotify'ın maruz kaldığı, aşağıdakilerden kaynaklanan veya bunlarla bağlantılı olan ve makul olarak öngörülebi…"
- alinti_yok · M120: "(6.2 TOPLU DAVA FERAGATİ) GEÇERLİ KANUNLARIN İZİN VERDİĞİ DURUMLARDA SİZ VE SPOTIFY, BİRBİRİNİZE KARŞI HERHANGİ BİR TOP…"
- alinti_yok · M128: "Tüm tahrimler, iddiada bulunan tarafın iddiaya yol açan eylemi, ihmali ya da kusuru ilk öğrendiği ya da makul olarak öğ…"
- alinti_yok · M132: "Spotify bu tahrim hükmünde gelecekte herhangi bir değişiklik... yaparsa 30 gün içinde Spotify'ın Bildirim adresine yazı…"

## Yemek.com Kullanım Koşulları

Skor **80** (yuksek) · 54 bölüm · 1 parça · belirsizlik: yok

**Yakalanan (6)**

- yc-02 İçerik ve lisans: FSEK'teki tüm mali hakların devri (devir ve temlik dahil). → M18
- yc-03 Sorumluluk sınırlama: Sistem kullanımından doğan zararlar için tazminattan peşin feragat. → M26
- yc-07 İçerik ve lisans: Kullanıcı eserlerinin her mecrada ücretsiz kullanımı. → M40
- yc-08 Tek taraflı değişiklik: Ücretsiz hizmeti ücretliye çevirme. → M43
- yc-09 Tek taraflı değişiklik: Koşulları tek taraflı değiştirme. → M45
- yc-10 Veri paylaşımı ve aktarım: Kullanım verisinden rapor üretip satma/paylaşma. → M47

**Kaçırılan (5)**

- yc-01 Sorumluluk sınırlama _(hafif)_: Şifre kaynaklı zararlardan sorumsuzluk. — "Yemek.com şifre kullanımından doğacak problemlerden veya oluşabilecek zararlardan kesinli…"
- yc-04 Hesap kapatma ve fesih: Hesap kapatma/limitleme. — "kullanıcıyı hizmet dışına çıkarma hakkına sahip olduğunu kabul eder"
- yc-05 Sorumluluk sınırlama: Hizmeti durdurmadan sorumsuzluk. — "Yemek.com’un kullanıcılarına veya üçüncü kişilere karşı hiçbir sorumluluğu olmayacaktır"
- yc-06 Hesap kapatma ve fesih: Kullanıcı dosyalarını silme, sorumsuzluk. — "uygun göreceği periyotlarla yedekleme ve silme yetkisine sahiptir"
- yc-11 Uyuşmazlık ve delil: Tüketicinin yerleşim yeri yerine İstanbul. — "İstanbul Merkez Mahkemeleri ve İcra Müdürlükleri yetkilidir"

**Yanlış alarm (3)**

- M35 Hesap kapatma ve fesih (dusuk, güven 0.8): "Yemek.com herhangi bir zamanda sistemin çalışmasını geçici bir süre askıya alabilir veya tamamen du…" — Şirket hizmeti gerekçe belirtmeden tamamen durdurabilir. Bu durum kullanıcı deneyimini kesintiye uğratır ancak genellik…
- M37 Sorumluluk sınırlama (orta, güven 0.9): "Yemek.com, hizmetlerinin zamanında, güvenli ve hatasız olarak sunulması ... için gerekli özeni göst…" — Şirket hizmetin kesintisiz, güvenli veya doğru olacağını garanti etmez. Hizmet kalitesinden kaynaklı sorunlarda kullanı…
- M41 Sorumluluk sınırlama (orta, güven 0.95): "Yemek.com sistemine kullanıcılara tarafından eklenen tariflerin doğruluğundan, güvenilirliğinden so…" — Kullanıcıların yüklediği yemek tariflerinin yanlış olması veya sağlık sorunu yaratması durumunda şirket sorumluluk alma…

## Yemek.com Gizlilik Politikası

Skor **54** (orta) · 85 bölüm · 1 parça · belirsizlik: yok

**Yakalanan (4)**

- yg-01 Veri paylaşımı ve aktarım: Kullanım alışkanlıklarından profilleme ve yeniden pazarlama. → M24
- yg-02 Veri paylaşımı ve aktarım: Geniş alıcı grubu ve yurt dışına aktarım. → M64
- yg-04 Veri paylaşımı ve aktarım: Dünyanın her yerinde saklamaya peşin rıza. → M66
- yg-06 Tek taraflı değişiklik: Politikayı tek taraflı güncelleme, takip yükü kullanıcıda. → M85

**Kaçırılan (2)**

- yg-03 Veri paylaşımı ve aktarım: Türetilmiş verilerin iş ortaklarına ve grup şirketlerine aktarımı. — "kişisel verileriniz kullanılarak elde edilen yeni verileri"
- yg-05 Sorumluluk sınırlama _(hafif)_: Veri işlemeye itiraz edenin sorumluluğu üstlenmesi. — "bu kapsamda doğacak her türlü sorumluluğun size ait olacağını beyan edersiniz"

**Yanlış alarm (0)**


**Doğrulayıcının attığı iddialar (1)**

- tekrar · M64: "Aynı amaçlar doğrultusunda ve bunlarla sınırlı olarak kişisel verileriniz devam eden sayfada açık rızanız ile Kanun’un …"
