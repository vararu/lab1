<script setup>
import { ref, reactive, computed, onMounted, watch } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import PageSection from "./components/PageSection.vue";
import FilterBar from "./components/FilterBar.vue";
import PropertyList from "./components/PropertyList.vue";
import ComparePanel from "./components/ComparePanel.vue";
import MortgageForm from "./components/MortgageForm.vue";
import BaseBadge from "./components/BaseBadge.vue";
import { propertiesData } from "./data/properties.js";

const STORAGE_PROPERTIES_KEY = "real_estate_properties_v1";
const STORAGE_COMPARE_KEY = "real_estate_compare_ids_v1";

const properties = ref([]);
const compareIds = ref([]);
const selectedMortgageId = ref(null);
const isCompareVisible = ref(true);

const filters = reactive({
  searchQuery: "",
  propertyType: "all",
  minArea: null,
  maxArea: null,
  onlyVerified: false,
  sortBy: "default"
});

onMounted(() => {
  try {
    const savedProperties = localStorage.getItem(STORAGE_PROPERTIES_KEY);
    if (savedProperties) {
      const parsed = JSON.parse(savedProperties);
      properties.value = Array.isArray(parsed) && parsed.length > 0 ? parsed : [...propertiesData];
    } else {
      properties.value = [...propertiesData];
      localStorage.setItem(STORAGE_PROPERTIES_KEY, JSON.stringify(properties.value));
    }

    const savedCompare = localStorage.getItem(STORAGE_COMPARE_KEY);
    if (savedCompare) {
      const parsedIds = JSON.parse(savedCompare);
      if (Array.isArray(parsedIds)) {
        compareIds.value = parsedIds;
      }
    }
  } catch {
    properties.value = [...propertiesData];
    compareIds.value = [];
  }
});

watch(
  compareIds,
  (newIds) => {
    localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(newIds));
  },
  { deep: true }
);

const filteredAndSortedProperties = computed(() => {
  const query = filters.searchQuery.toLowerCase();

  const filtered = properties.value.filter((item) => {
    if (query) {
      const matchesTitle = item.title.toLowerCase().includes(query);
      const matchesAddress = item.address.toLowerCase().includes(query);
      if (!matchesTitle && !matchesAddress) return false;
    }

    if (filters.propertyType !== "all" && item.type !== filters.propertyType) {
      return false;
    }

    if (typeof filters.minArea === "number" && !Number.isNaN(filters.minArea) && filters.minArea > 0) {
      if (item.area < filters.minArea) return false;
    }

    if (typeof filters.maxArea === "number" && !Number.isNaN(filters.maxArea) && filters.maxArea > 0) {
      if (item.area > filters.maxArea) return false;
    }

    if (filters.onlyVerified && !item.isVerified) {
      return false;
    }

    return true;
  });

  if (filters.sortBy === "price-asc") {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (filters.sortBy === "price-desc") {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  if (filters.sortBy === "area-asc") {
    return [...filtered].sort((a, b) => a.area - b.area);
  }
  if (filters.sortBy === "area-desc") {
    return [...filtered].sort((a, b) => b.area - a.area);
  }

  return filtered;
});

const verifiedCount = computed(() => {
  return filteredAndSortedProperties.value.filter((item) => item.isVerified).length;
});

const comparedProperties = computed(() => {
  return properties.value.filter((item) => compareIds.value.includes(item.id));
});

const averageComparePricePerSqm = computed(() => {
  if (comparedProperties.value.length === 0) return 0;
  const totalPerSqm = comparedProperties.value.reduce((sum, item) => {
    return sum + (item.area > 0 ? item.price / item.area : 0);
  }, 0);
  return Math.round(totalPerSqm / comparedProperties.value.length);
});

const totalComparePrice = computed(() => {
  return comparedProperties.value.reduce((sum, item) => sum + item.price, 0);
});

const selectedMortgageProperty = computed(() => {
  if (selectedMortgageId.value === null) return null;
  return properties.value.find((item) => item.id === selectedMortgageId.value) || null;
});

const handleToggleCompare = (id) => {
  const idx = compareIds.value.indexOf(id);
  if (idx === -1) {
    compareIds.value.push(id);
    isCompareVisible.value = true;
  } else {
    compareIds.value.splice(idx, 1);
  }
};

const handleClearCompare = () => {
  compareIds.value = [];
};

const handleSelectForMortgage = (id) => {
  selectedMortgageId.value = id;
  const target = document.getElementById("mortgage");
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
};

const handleOpenCompare = () => {
  isCompareVisible.value = true;
  const target = document.getElementById("compare");
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
  }
};

const resetFilters = () => {
  filters.searchQuery = "";
  filters.propertyType = "all";
  filters.minArea = null;
  filters.maxArea = null;
  filters.onlyVerified = false;
  filters.sortBy = "default";
};
</script>

<template>
  <AppHeader
    title="Агентство недвижимости"
    subtitle="Интерактивный подбор объектов, сравнение цены за м² и расчёт ипотеки"
    :compare-count="comparedProperties.length"
    @open-compare="handleOpenCompare"
  />

  <main class="main">
    <PageSection section-id="hero" title="Подбор и сравнение недвижимости">
      <p>
        Используйте фильтры по типу объекта, площади и юридической проверке, добавляйте понравившиеся варианты в таблицу сравнения и рассчитывайте ежемесячный платёж по ипотеке.
      </p>
      <template #footer>
        <div class="hero-actions">
          <a class="button" href="#catalog">Перейти к каталогу</a>
          <a class="button button_outline" href="#mortgage">Ипотечный калькулятор</a>
        </div>
      </template>
    </PageSection>

    <PageSection section-id="catalog">
      <template #header>
        <h2 class="section-heading">
          Каталог объектов ({{ filteredAndSortedProperties.length }})
        </h2>
        <div class="catalog-badges">
          <BaseBadge variant="verified">
            Проверено: {{ verifiedCount }} из {{ filteredAndSortedProperties.length }}
          </BaseBadge>
          <BaseBadge variant="primary">
            В сравнении: {{ comparedProperties.length }}
          </BaseBadge>
        </div>
      </template>

      <FilterBar
        :filters="filters"
        :total-count="properties.length"
        :filtered-count="filteredAndSortedProperties.length"
        @reset-filters="resetFilters"
      />

      <PropertyList
        :items="filteredAndSortedProperties"
        :compare-ids="compareIds"
        :selected-mortgage-id="selectedMortgageId"
        @toggle-compare="handleToggleCompare"
        @select-for-mortgage="handleSelectForMortgage"
        @reset-filters="resetFilters"
      />
    </PageSection>

    <PageSection section-id="compare">
      <template #header>
        <h2 class="section-heading">
          Таблица сравнения объектов ({{ comparedProperties.length }})
        </h2>
        <button
          type="button"
          class="toggle-section-btn"
          @click="isCompareVisible = !isCompareVisible"
        >
          {{ isCompareVisible ? "Свернуть таблицу" : "Показать таблицу" }}
        </button>
      </template>

      <ComparePanel
        v-if="isCompareVisible"
        :items="comparedProperties"
        :average-price-per-sqm="averageComparePricePerSqm"
        :total-compare-price="totalComparePrice"
        @remove-compare="handleToggleCompare"
        @clear-compare="handleClearCompare"
        @select-for-mortgage="handleSelectForMortgage"
      />
      <p v-else class="collapsed-hint">
        Блок сравнения свёрнут. Выбрано объектов: {{ comparedProperties.length }}.
      </p>
    </PageSection>

    <PageSection section-id="mortgage" title="Калькулятор и заявка на ипотеку">
      <MortgageForm :selected-property="selectedMortgageProperty" />
    </PageSection>
  </main>

  <AppFooter />
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.main {
  grid-area: main;
  width: 100%;
  max-width: $container-max;
  margin: 0 auto;
  padding: $space-lg $space-md;
  display: grid;
  gap: $space-xl;

  @media (min-width: $bp-tablet) {
    padding: $space-xl $space-lg;
  }

  @media (min-width: $bp-desktop) {
    padding: $space-2xl $space-lg;
  }
}

.section-heading {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  color: $color-text;
  border-left: 4px solid $color-primary;
  padding-left: $space-sm;

  @media (min-width: $bp-tablet) {
    font-size: 1.6rem;
  }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $space-sm;
}

.button_outline {
  background-color: $color-surface;
  color: $color-primary;
  border: 1px solid $color-primary;

  &:hover {
    background-color: #eff6ff;
  }
}

.catalog-badges {
  display: flex;
  flex-wrap: wrap;
  gap: $space-sm;
}

.toggle-section-btn {
  padding: $space-xs $space-md;
  border: 1px solid $color-border;
  border-radius: $radius-sm;
  background-color: $color-surface;
  color: $color-text;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;

  &:hover {
    background-color: $color-bg;
  }
}

.collapsed-hint {
  margin: 0;
  color: $color-text-muted;
}
</style>