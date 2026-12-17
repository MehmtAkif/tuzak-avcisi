// Demo düzeneğindeki iframe (ziyaret edilen sayfa) için yardımcı.
Cypress.Commands.add("sayfaBelgesi", () => cy.get("[data-cy=sayfa]").its("0.contentDocument").should("exist"));
Cypress.Commands.add("raporHazir", () => cy.get("[data-cy=panel]", { timeout: 30000 }).should("have.attr", "data-asama", "rapor"));
