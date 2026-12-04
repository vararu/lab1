<script setup>
defineProps({
  disclaimer: {
    type: String,
    default: "Учебный проект на Vue 3. Все объекты и цены приведены в демонстрационных целях."
  },
  contacts: {
    type: String,
    default: "Контакты: student@mail.ru · +7 (777) 777-77-77"
  }
});
</script>

<template>
  <footer class="footer">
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

  p {
    margin: 0;
  }
}
</style>
