// YouTube demosu (1920x1080): npm run demo:youtube → cypress/videos/demo.cy.js.mp4
// cypress.demo.config.js ile aynı senaryo; Chrome 1.5 ölçekle kaydedilir, ffmpeg ile 1920x1080'e oturtulur.
import { defineConfig } from "cypress";
import demo from "./cypress.demo.config.js";

export default defineConfig({
  ...demo,
  e2e: {
    ...demo.e2e,
    viewportWidth: 1264,
    viewportHeight: 594,
    videoCompression: false,
    setupNodeEvents(on) {
      on("before:browser:launch", (browser, opts) => {
        if (browser.name === "electron") {
          opts.preferences.width = 1920;
          opts.preferences.height = 1080;
        } else if (browser.family === "chromium") {
          // 1280x720 pencere, 1.5 ölçek: uygulama %100 boyutta, kayıt ~1900 px genişlikte keskin çıkar
          opts.args.push("--window-size=1280,720", "--force-device-scale-factor=1.5");
        }
        return opts;
      });
    },
  },
});
