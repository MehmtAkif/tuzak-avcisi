// Demo videosu: npm run demo:video → cypress/videos/demo.cy.js.mp4
import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:8095",
    specPattern: "cypress/sunum/demo.cy.js",
    supportFile: "cypress/support/e2e.js",
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    videoCompression: 28,
    defaultCommandTimeout: 15000,
    env: { NO_COMMAND_LOG: 1 }, // videoda yalnızca uygulama görünsün
  },
});
