<script setup>
import { onMounted } from "vue";
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import AppFooter from "@/components/AppFooter.vue";
import { useCatalogStore } from "@/stores/catalog";

const catalogStore = useCatalogStore();

onMounted(() => {
  catalogStore.fetchCatalog();
});
</script>

<template>
  <AppHeader />
  <main class="main">
    <RouterView />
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
</style>
