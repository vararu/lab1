<script setup>
defineProps({
  sectionId: {
    type: String,
    default: ""
  },
  title: {
    type: String,
    default: ""
  }
});
</script>

<template>
  <section :id="sectionId || undefined" class="page-section">
    <header v-if="$slots.header || title" class="page-section__header">
      <slot name="header">
        <h2 class="page-section__title">{{ title }}</h2>
      </slot>
    </header>

    <div class="page-section__body">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="page-section__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.page-section {
  display: grid;
  gap: $space-md;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-sm;
  }

  &__title {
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

  &__body {
    display: grid;
    gap: $space-md;
  }

  &__footer {
    padding-top: $space-xs;
    color: $color-text-muted;
    font-size: 0.9rem;
  }
}
</style>
