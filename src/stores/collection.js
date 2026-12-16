import { defineStore } from "pinia";
import { useCatalogStore } from "./catalog.js";

const STORAGE_COLLECTION_KEY = "real_estate_collection_v1";
const MAX_COMPARE_ITEMS = 4;

function loadSavedCollection() {
  try {
    const raw = localStorage.getItem(STORAGE_COLLECTION_KEY);
    if (!raw) {
      return {
        compareIds: [],
        selectedMortgageId: null,
        submittedApplications: []
      };
    }
    const parsed = JSON.parse(raw);
    return {
      compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds.slice(0, MAX_COMPARE_ITEMS) : [],
      selectedMortgageId: parsed.selectedMortgageId ?? null,
      submittedApplications: Array.isArray(parsed.submittedApplications) ? parsed.submittedApplications : []
    };
  } catch {
    return {
      compareIds: [],
      selectedMortgageId: null,
      submittedApplications: []
    };
  }
}

export const useCompareStore = defineStore("collection", {
  state: () => {
    const initial = loadSavedCollection();
    return {
      compareIds: initial.compareIds,
      selectedMortgageId: initial.selectedMortgageId,
      submittedApplications: initial.submittedApplications,
      compareLimitNotice: ""
    };
  },

  getters: {
    comparedItems: (state) => {
      const catalogStore = useCatalogStore();
      return catalogStore.items.filter((item) => state.compareIds.includes(item.id));
    },

    compareCount: (state) => state.compareIds.length,

    averagePricePerSqm() {
      const list = this.comparedItems;
      if (list.length === 0) return 0;
      const sumPerSqm = list.reduce((acc, item) => {
        return acc + (item.area > 0 ? item.price / item.area : 0);
      }, 0);
      return Math.round(sumPerSqm / list.length);
    },

    totalComparePrice() {
      return this.comparedItems.reduce((sum, item) => sum + item.price, 0);
    },

    selectedMortgageProperty() {
      const catalogStore = useCatalogStore();
      if (!this.selectedMortgageId) return null;
      return catalogStore.getById(this.selectedMortgageId);
    }
  },

  actions: {
    toggleCompare(id) {
      const numericId = Number(id);
      const index = this.compareIds.indexOf(numericId);

      if (index !== -1) {
        this.compareIds.splice(index, 1);
        this.compareLimitNotice = "";
        return { added: false };
      }

      if (this.compareIds.length >= MAX_COMPARE_ITEMS) {
        this.compareLimitNotice = `Одновременно можно сравнить не более ${MAX_COMPARE_ITEMS} объектов. Удалите один объект из списка сравнения.`;
        return { added: false, limitReached: true };
      }

      this.compareIds.push(numericId);
      this.compareLimitNotice = "";
      return { added: true };
    },

    removeCompare(id) {
      const numericId = Number(id);
      this.compareIds = this.compareIds.filter((itemId) => Number(itemId) !== numericId);
      this.compareLimitNotice = "";
    },

    clearCompare() {
      this.compareIds = [];
      this.compareLimitNotice = "";
    },

    selectForMortgage(id) {
      this.selectedMortgageId = id ? Number(id) : null;
    },

    submitApplication(payload) {
      const record = {
        id: Date.now(),
        createdAt: new Date().toLocaleString("ru-RU"),
        ...payload
      };
      this.submittedApplications.unshift(record);
      return record;
    }
  }
});

export const useCollectionStore = useCompareStore;
