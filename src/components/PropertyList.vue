<script setup>
import PropertyCard from "./PropertyCard.vue";

defineProps({
  items: {
    type: Array,
    required: true
  }
});
</script>

<template>
  <div v-if="items.length > 0" class="catalog-grid">
    <PropertyCard
      v-for="item in items"
      :key="item.id"
      :title="item.title"
      :address="item.address"
      :area="item.area"
      :floor="item.floor"
      :price="item.price"
      :is-verified="item.isVerified"
      :image-url="item.imageUrl"
    />
  </div>
  <p v-else class="empty-message">Объекты недвижимости в каталоге не найдены.</p>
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

.empty-message {
  margin: 0;
  color: $color-text-muted;
}
</style>
