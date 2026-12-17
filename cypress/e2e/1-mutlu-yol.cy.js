// Mutlu yol: kurgusal Örnek Market sözleşmesi. LLM cevabı eval/kaset'ten oynatılır (gerçek qwen3.7-flash kaydı).
import { metindeGeciyor } from "../../src/cekirdek/normal.js";

describe("Mutlu yol — sözleşme sayfası", () => {
  beforeEach(() => cy.visit("/demo/"));

  it("hukuki tavsiye olmadığı uyarısı analizden önce ve sonra görünür", () => {
    cy.get("[data-cy=hukuki-uyari]").should("be.visible").and("contain", "hukuki tavsiye değildir");
    cy.raporHazir();
    cy.get("[data-cy=hukuki-uyari]").should("be.visible");
  });

  it("sözleşme sayfasını algılar, otomatik tarar ve deterministik skoru gösterir", () => {
    cy.raporHazir();
    cy.get("[data-cy=skor]").should("have.attr", "data-skor", "84").and("contain", "Yüksek risk");
    cy.get("[data-cy=madde]").should("have.length", 8);
    cy.get("[data-cy=belirsizlik]").should("not.exist");
    cy.get("[data-cy=kapsam]").should("contain", "%100").and("contain", "birebir doğrulandı");
  });

  it("her maddenin alıntısı sayfadaki metinde birebir geçer", () => {
    cy.raporHazir();
    cy.sayfaBelgesi().then((doc) => {
      const sayfaMetni = doc.body.innerText;
      cy.window().then((w) => {
        for (const m of w.__sonRapor.maddeler) expect(metindeGeciyor(m.alinti, sayfaMetni), m.alinti).to.equal(true);
      });
    });
  });

  it("kullanıcıyı koruyan maddeleri (cayma hakkı, istediği zaman çıkış) risk saymaz", () => {
    cy.raporHazir();
    cy.get("[data-cy=alinti]").each(($a) => {
      expect($a.text()).not.to.contain("cayma hakkına sahiptir");
      expect($a.text()).not.to.contain("dilediği zaman hesap ayarları");
    });
  });

  it("'Sayfada göster' doğrulanmış alıntıyı sayfada vurgular", () => {
    cy.raporHazir();
    cy.get("[data-cy=madde][data-kategori=uyusmazlik_ve_delil] [data-cy=sayfada-goster]").click();
    cy.get("[data-cy=panel]").should("have.attr", "data-son-vurgu").and("not.eq", "bulunamadi");
    cy.sayfaBelgesi().its("documentElement").should("have.attr", "data-tuzak-vurgu");
    cy.get("[data-cy=sayfa]").its("0.contentWindow.CSS.highlights").invoke("has", "tuzak-avcisi").should("eq", true);
  });

  it("GÜVENLİK: model çıktısındaki HTML çalıştırılmaz, düz metin olarak gösterilir", () => {
    cy.intercept("POST", "/api/chat/completions", {
      model: "saldirgan",
      choices: [
        {
          message: {
            content: JSON.stringify({
              maddeler: [{ madde_id: "M15", kategori: "tek_tarafli_degisiklik", ciddiyet: "yuksek", alinti: "işbu sözleşmeyi tek taraflı olarak değiştirme hakkını saklı tutar", aciklama: '<img src=x onerror="window.__xss=1"> değişiklik', guven: 0.9 }],
              enjeksiyon_suphesi: [],
              sayfa_turu: "uyelik",
              genel_not: "<script>window.__xss=2</script>",
            }),
          },
        },
      ],
    });
    cy.visit("/demo/");
    cy.raporHazir();
    cy.get("[data-cy=madde] .aciklama").should("contain.text", "<img src=x");
    cy.get("[data-cy=panel] img").should("not.exist");
    cy.window().its("__xss").should("be.undefined");
  });
});
