<script setup>
import { RouterLink } from "vue-router";

defineProps({
  disclaimer: {
    type: String,
    default: "Учебный проект на Vue 3, Vue Router и Pinia (ЛР №9, Вариант 5)."
  },
  contacts: {
    type: String,
    default: "Контакты: student@mail.ru · +7 (777) 777-77-77"
  }
});
</script>

<template>
  <footer class="footer">
    <div class="footer__links">
      <RouterLink :to="{ name: 'home' }">Главная</RouterLink>
      <RouterLink :to="{ name: 'catalog' }">Каталог</RouterLink>
      <RouterLink :to="{ name: 'collection' }">Сравнение</RouterLink>
      <RouterLink :to="{ name: 'checkout' }">Ипотека</RouterLink>
    </div>
    <p>{{ disclaimer }}</p>
    <p>{{ contacts }}</p>
  </footer>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.footer {
  grid-area: footer;
  background-color: $color-text;
  color: #d1d5db;
  padding: $space-lg $space-md;
  text-align: center;
  font-size: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: $space-xs;
  align-items: center;

  &__links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: $space-md;
    margin-bottom: $space-xs;

    a {
      color: #93c5fd;
      text-decoration: none;

      &:hover {
        color: #fff;
        text-decoration: underline;
      }
    }
  }

  p {
    margin: 0;
  }
}
</style>
