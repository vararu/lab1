import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        catalog: resolve(__dirname, "catalog.html"),
        detail: resolve(__dirname, "detail.html"),
        collection: resolve(__dirname, "collection.html"),
        checkout: resolve(__dirname, "checkout.html")
      }
    }
  }
});
