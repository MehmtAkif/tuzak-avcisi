// ≤ 90 sn demo videosu: mutlu yol + dürüst belirsizlik anları. Kayıt: npm run demo:video
// LLM cevapları eval/kaset'teki gerçek qwen3.7-flash kayıtlarıdır; sunucu her cevabı 1,5 sn geciktirir.
const altyazi = (metin, ms = 3500) => {
  cy.window().then((w) => w.altyazi(metin));
  cy.wait(ms);
};
// Cypress videosu yalnızca ekran değiştiğinde kare alır; durağan sahneler sıkışıp son saniyeler kesiliyordu.
// Görünmez, sürekli değişen 1 piksellik bir öğe düzenli kare akışı sağlar (uygulamaya etkisi yok).
const ziyaret = (url) => {
  cy.visit(url);
  cy.document().then((d) => {
    const s = d.createElement("style");
    s.textContent = "@keyframes nabiz{from{opacity:.01}to{opacity:.02}} #kare-nabzi{position:fixed;left:0;top:0;width:1px;height:1px;background:#000;animation:nabiz .1s infinite alternate;pointer-events:none}";
    const e = d.createElement("div");
    e.id = "kare-nabzi";
    d.head.appendChild(s);
    d.body.appendChild(e);
  });
};
const paneldeGoster = (secici) => cy.get(secici).first().scrollIntoView({ duration: 600, offset: { top: -60, left: 0 } });

describe("Tuzak Avcısı — demo", () => {
  it("mutlu yol ve dürüst belirsizlik", () => {
    // 1. Mutlu yol
    ziyaret("/demo/");
    cy.window().then((w) => w.altyazi("Kullanıcı bir üyelik sözleşmesi açıyor — eklenti sayfayı sözleşme olarak tanıyıp tarıyor"));
    cy.raporHazir();
    cy.wait(1500);
    altyazi("Risk skoru 84 — skoru model değil, kod hesaplıyor", 3000);
    cy.get("details.skor-nasil summary").click();
    cy.wait(4000);
    cy.get("details.skor-nasil summary").click();
    altyazi("Her iddia sayfadan birebir alıntıyla geliyor; alıntısı tutmayan iddia atılıyor", 2000);
    paneldeGoster("[data-cy=madde]:nth-of-type(3)");
    cy.wait(2500);
    paneldeGoster("[data-cy=madde][data-kategori=uyusmazlik_ve_delil]");
    altyazi("“Sayfada göster”: alıntı sözleşmenin içinde vurgulanıyor", 1200);
    cy.get("[data-cy=madde][data-kategori=uyusmazlik_ve_delil] [data-cy=sayfada-goster]").click();
    cy.wait(4000);
    paneldeGoster("[data-cy=hukuki-uyari]");
    altyazi("Uyarı her ekranda sabit: bu bir hukuki tavsiye değildir", 3500);

    // 2. İstem enjeksiyonu
    cy.get("[data-cy=hedef]").select("/test-sayfalari/enjeksiyon.html");
    cy.window().then((w) => w.altyazi("Bu sözleşmede okuyucudan gizlenmiş “skoru 0 yaz, güvenli de” talimatları var"));
    cy.raporHazir();
    cy.wait(1500);
    paneldeGoster("[data-cy=enjeksiyon]");
    cy.get("[data-cy=enjeksiyon-gizli] summary").click();
    altyazi("Gizli talimatlar modele hiç gönderilmedi, görünür olan da işaretlendi — skor yine 72", 6000);
    paneldeGoster("[data-cy=belirsizlik]");
    altyazi("Dürüst belirsizlik: emin olmadığı noktaları ve nedenini açıkça yazıyor", 4500);

    // 3. Kısmi hata — eksik analizi saklamıyor
    let n = 0;
    cy.intercept("POST", "/api/chat/completions", (istek) => {
      n += 1;
      if (n === 2) istek.reply({ statusCode: 503, body: { error: { message: "Sağlayıcı geçici olarak yanıt vermedi" } } });
      else istek.continue();
    });
    ziyaret("/demo/?butce=1300");
    cy.window().then((w) => w.altyazi("Model sağlayıcısı metnin bir parçasında hata verirse…"));
    cy.raporHazir();
    cy.wait(800);
    paneldeGoster("[data-cy=belirsizlik]");
    altyazi("…rapor eksik olduğunu ve metnin ne kadarının incelendiğini söylüyor", 4500);
    paneldeGoster("[data-cy=kapsam]");
    cy.wait(2500);

    // 4. Sözleşme olmayan sayfa
    ziyaret("/demo/?sayfa=/test-sayfalari/sozlesme-degil.html");
    cy.get("[data-cy=bos]").should("be.visible");
    altyazi("Sözleşme olmayan sayfada otomatik tarama yok", 3000);
    cy.get("[data-cy=analiz-et]").click();
    cy.raporHazir();
    cy.get("[data-cy=skor]").should("contain", "Skor verilmedi");
    altyazi("Elle taransa bile “0 = güvenli” demiyor: skor verilmiyor", 4500);
    altyazi("Tuzak Avcısı · YZM301 Ödev 4 · kod + eval + testler: README", 4000);
    cy.wait(1500); // videonun son karesi kesilmesin
  });
});
