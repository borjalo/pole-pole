import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "6d286676a0d7917c02086c2b802d69bc",
  worker: {
    name: "pole-pole",
    entrypoint: "./index.ts",
    compatibilityDate: "2026-12-01",
    assets: {
      htmlHandling: "drop-trailing-slash",
      notFoundHandling: "404-page",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      LOGSNAG_API_TOKEN: bindings.secret(),
      LOGSNAG_URL: bindings.text("https://api.logsnag.com/v1/log"),
    },
    observability: { enabled: true },
  },
});
