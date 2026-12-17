// Sistemin emin olmadığını dürüstçe söylediği durumlar.
describe("Dürüst belirsizlik", () => {
  it("sözleşme olmayan sayfa: otomatik taramaz; elle taranınca '0 = güvenli' yerine skor vermez", () => {
    cy.visit("/demo/?sayfa=/test-sayfalari/sozlesme-degil.html");
    cy.get("[data-cy=bos]").should("contain", "sözleşme gibi görünmüyor");
    cy.get("[data-cy=analiz-et]").click();
    cy.raporHazir();
    cy.get("[data-cy=skor]").should("have.attr", "data-skor", "yok");
    cy.get("[data-cy=belirsizlik] li[data-kod=sozlesme_degil]").should("exist");
  });

  it("sağlayıcı bir parçada hata verirse: kalan parçalarla rapor + 'metnin %X'i incelenmedi'", () => {
    let n = 0;
    cy.intercept("POST", "/api/chat/completions", (istek) => {
      n += 1;
      if (n === 2) istek.reply({ statusCode: 503, body: { error: { message: "Sağlayıcı geçici olarak yanıt vermedi" } } });
      else istek.continue();
    });
    cy.visit("/demo/?butce=1300");
    cy.raporHazir();
    cy.get("[data-cy=belirsizlik] li[data-kod=eksik_parca]").should("contain", "3 parçadan 1 tanesi analiz edilemedi");
    cy.get("[data-cy=kapsam]").invoke("text").should("match", /Metnin %\d{1,2}'i incelendi/);
    cy.get("[data-cy=skor]").invoke("attr", "data-skor").should("not.eq", "yok");
  });

  it("LLM tamamen yanıt vermezse: skor yok, neden açıkça yazılı", () => {
    cy.intercept("POST", "/api/chat/completions", { statusCode: 401, body: { error: { message: "User not found." } } });
    cy.visit("/demo/");
    cy.raporHazir();
    cy.get("[data-cy=skor]").should("have.attr", "data-skor", "yok").and("contain", "Skor verilmedi");
    cy.get("[data-cy=belirsizlik] li[data-kod=analiz_yok]").should("exist");
    cy.get("[data-cy=rapor]").should("contain", "401");
  });

  it("modelin düşük güvenli maddesi 'Emin değil' olarak işaretlenir ve yarım ağırlık alır", () => {
    cy.intercept("POST", "/api/chat/completions", {
      model: "test",
      choices: [{ message: { content: JSON.stringify({ maddeler: [{ madde_id: "M14", kategori: "sorumluluk_sinirlama", ciddiyet: "yuksek", alinti: "doğrudan veya dolaylı hiçbir zarardan sorumlu tutulamaz", aciklama: "Şirket zararlardan sorumlu tutulamaz.", guven: 0.4 }], enjeksiyon_suphesi: [], sayfa_turu: "uyelik", genel_not: "" }) } }],
    });
    cy.visit("/demo/");
    cy.raporHazir();
    cy.get("[data-cy=emin-degil]").should("have.length", 1);
    cy.get("[data-cy=belirsizlik] li[data-kod=dusuk_guven]").should("exist");
    cy.get("[data-cy=skor]").should("have.attr", "data-skor", "13"); // 100 × 0.25 / 2
  });
});
