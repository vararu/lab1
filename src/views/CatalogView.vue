<script setup>
import { reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "@/components/PageSection.vue";
import FilterBar from "@/components/FilterBar.vue";
import PropertyList from "@/components/PropertyList.vue";
import BaseBadge from "@/components/BaseBadge.vue";
import { useCatalogStore } from "@/stores/catalog";
import { useCompareStore } from "@/stores/collection";

const router = useRouter();
const catalogStore = useCatalogStore();
const compareStore = useCompareStore();

const { items: properties, isLoading, error } = storeToRefs(catalogStore);
const { compareCount, compareLimitNotice } = storeToRefs(compareStore);

const filters = reactive({
  searchQuery: "",
  propertyType: "all",
  minArea: null,
  maxArea: null,
  onlyVerified: false,
  sortBy: "default"
});

const resetFilters = () => {
  filters.searchQuery = "";
  filters.propertyType = "all";
  filters.minArea = null;
  filters.maxArea = null;
  filters.onlyVerified = false;
  filters.sortBy = "default";
};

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

  if (filters.sortBy === "price-asc") return [...filtered].sort((a, b) => a.price - b.price);
  if (filters.sortBy === "price-desc") return [...filtered].sort((a, b) => b.price - a.price);
  if (filters.sortBy === "area-asc") return [...filtered].sort((a, b) => a.area - b.area);
  if (filters.sortBy === "area-desc") return [...filtered].sort((a, b) => b.area - a.area);

  return filtered;
});

const verifiedCount = computed(() => {
  return filteredAndSortedProperties.value.filter((item) => item.isVerified).length;
});

const handleSelectForMortgage = (id) => {
  compareStore.selectForMortgage(id);
  router.push({ name: "checkout" });
};
</script>

<template>
  <PageSection section-id="catalog" title="Каталог объектов недвижимости">
    <template #header>
      <div class="catalog-header">
        <h2 class="section-heading">Каталог объектов недвижимости</h2>
        <div class="catalog-badges">
          <BaseBadge variant="verified">Проверено: {{ verifiedCount }}</BaseBadge>
          <BaseBadge variant="primary">В сравнении: {{ compareCount }}/4</BaseBadge>
        </div>
      </div>
    </template>

    <FilterBar
      :filters="filters"
      :total-count="properties.length"
      :filtered-count="filteredAndSortedProperties.length"
      @reset-filters="resetFilters"
    />

    <div v-if="compareLimitNotice" class="alert alert--warning">
      {{ compareLimitNotice }}
    </div>

    <div v-if="isLoading" class="status-box">Загрузка каталога...</div>
    <div v-else-if="error" class="status-box status-box_error">{{ error }}</div>
    <PropertyList
      v-else
      :items="filteredAndSortedProperties"
      @select-for-mortgage="handleSelectForMortgage"
      @reset-filters="resetFilters"
    />
  </PageSection>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.catalog-header {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: $space-sm;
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

.catalog-badges {
  display: flex;
  flex-wrap: wrap;
  gap: $space-sm;
}

.alert--warning {
  background-color: #fef2f2;
  border: 1px solid #ef4444;
  color: #b91c1c;
  padding: $space-sm $space-md;
  border-radius: $radius-sm;
  font-weight: 600;
}

.status-box {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  padding: $space-lg;
  text-align: center;
  font-weight: 600;

  &_error {
    color: #b91c1c;
    background-color: #fef2f2;
    border-color: #fca5a5;
  }
}
</style>
