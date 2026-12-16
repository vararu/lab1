<script setup>
import { storeToRefs } from "pinia";
import { useCompareStore } from "@/stores/collection";
import PropertyCard from "./PropertyCard.vue";

defineProps({
  items: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(["select-for-mortgage", "reset-filters"]);

const compareStore = useCompareStore();
const { compareIds, selectedMortgageId } = storeToRefs(compareStore);
</script>

<template>
  <div v-if="items.length > 0" class="catalog-grid">
    <PropertyCard
      v-for="item in items"
      :id="item.id"
      :key="item.id"
      :type="item.type"
      :title="item.title"
      :address="item.address"
      :area="item.area"
      :floor="item.floor"
      :price="item.price"
      :is-verified="item.isVerified"
      :image-url="item.imageUrl"
      :is-compared="compareIds.includes(item.id)"
      :is-mortgage-selected="selectedMortgageId === item.id"
      @toggle-compare="(id) => compareStore.toggleCompare(id)"
      @select-for-mortgage="(id) => emit('select-for-mortgage', id)"
    />
  </div>

  <div v-else class="empty-state">
    <p class="empty-state__title">По вашему запросу ничего не найдено</p>
    <p class="empty-state__text">
      Попробуйте изменить параметры поиска, диапазон площади или сбросить установленные фильтры.
    </p>
    <button
      type="button"
      class="empty-state__btn"
      @click="emit('reset-filters')"
    >
      Сбросить фильтры
    </button>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.catalog-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: $space-md;

  @media (min-width: $bp-tablet) {
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: $space-lg;
  }
}

.empty-state {
  background-color: $color-surface;
  border: 1px dashed $color-border;
  border-radius: $radius-md;
  padding: $space-xl $space-md;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-sm;

  &__title {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: $color-text;
  }

  &__text {
    margin: 0;
    color: $color-text-muted;
    max-width: 480px;
  }

  &__btn {
    margin-top: $space-xs;
    padding: $space-sm $space-lg;
    border: none;
    border-radius: $radius-sm;
    background-color: $color-primary;
    color: #fff;
    font-size: 0.95rem;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background-color $transition-fast;

    &:hover {
      background-color: $color-primary-dark;
    }
  }
}
</style>
