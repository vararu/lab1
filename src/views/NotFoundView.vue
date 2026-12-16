<script setup>
import { useRoute, RouterLink } from "vue-router";

const route = useRoute();
</script>

<template>
  <div class="not-found">
    <p class="not-found__code">404</p>
    <h2 class="not-found__title">Страница не найдена</h2>
    <p class="not-found__text">
      Запрошенный адрес <code>{{ route.fullPath }}</code> отсутствует в приложении.
    </p>
    <RouterLink :to="{ name: 'home' }" class="button">Вернуться на главную</RouterLink>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.not-found {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-2xl $space-md;
  text-align: center;
  display: grid;
  justify-items: center;
  gap: $space-sm;

  &__code {
    margin: 0;
    font-size: 3rem;
    font-weight: 800;
    color: $color-primary;
    line-height: 1;
  }

  &__title {
    margin: 0;
    font-size: 1.5rem;
  }

  &__text {
    margin: 0;
    color: $color-text-muted;
  }
}
</style>
