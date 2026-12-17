import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:8094",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    trashAssetsBeforeRuns: false, // demo videosunu silmesin
    defaultCommandTimeout: 15000,
    chromeWebSecurity: true,
  },
});
