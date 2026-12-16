import { defineStore } from "pinia";
import { propertiesData } from "@/data/properties.js";

const STORAGE_PROPERTIES_KEY = "real_estate_catalog_v1";

export const useCatalogStore = defineStore("catalog", {
  state: () => ({
    items: [],
    isLoading: false,
    error: null
  }),

  getters: {
    getById: (state) => {
      return (id) => {
        const numericId = Number(id);
        return state.items.find((item) => Number(item.id) === numericId) || null;
      };
    },
    featuredItems: (state) => {
      return state.items.filter((item) => item.isVerified).slice(0, 3);
    },
    totalCount: (state) => state.items.length
  },

  actions: {
    async fetchCatalog() {
      if (this.items.length > 0 && !this.error) {
        return this.items;
      }

      this.isLoading = true;
      this.error = null;

      try {
        await new Promise((resolve) => setTimeout(resolve, 180));

        const saved = localStorage.getItem(STORAGE_PROPERTIES_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.items = parsed;
            return this.items;
          }
        }

        this.items = [...propertiesData];
        localStorage.setItem(STORAGE_PROPERTIES_KEY, JSON.stringify(this.items));
        return this.items;
      } catch (err) {
        this.error = err instanceof Error ? err.message : "Ошибка загрузки каталога недвижимости";
        this.items = [...propertiesData];
        return this.items;
      } finally {
        this.isLoading = false;
      }
    }
  }
});
