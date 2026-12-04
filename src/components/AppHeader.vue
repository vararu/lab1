<script setup>
defineProps({
  title: {
    type: String,
    default: "Агентство недвижимости"
  },
  subtitle: {
    type: String,
    default: "Найдите квартиру для жизни и инвестиций"
  },
  navItems: {
    type: Array,
    default: () => [
      { label: "Главная", href: "#hero" },
      { label: "Каталог объектов", href: "#catalog" },
      { label: "Наши услуги", href: "#services" },
      { label: "Как начать", href: "#steps" }
    ]
  }
});
</script>

<template>
  <header class="header">
    <div>
      <h1 class="header__title">{{ title }}</h1>
      <p class="header__subtitle">{{ subtitle }}</p>
    </div>

    <nav class="nav header__nav" aria-label="Основная навигация">
      <ul class="nav__list">
        <li v-for="item in navItems" :key="item.href" class="nav__item">
          <a class="nav__link" :href="item.href">{{ item.label }}</a>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.header {
  grid-area: header;
  background-color: $color-surface;
  border-bottom: 1px solid $color-border;
  box-shadow: $shadow-sm;
  padding: $space-lg $space-md;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-sm;

  &__title {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 700;
    color: $color-text;
  }

  &__subtitle {
    margin: $space-xs 0 0;
    color: $color-text-muted;
    font-size: 0.95rem;
  }

  &__nav {
    width: 100%;
    max-width: $container-max;
    margin-top: $space-md;
  }

  @media (min-width: $bp-tablet) {
    padding: $space-xl $space-lg;

    &__title {
      font-size: 2rem;
    }
  }

  @media (min-width: $bp-desktop) {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
    text-align: left;

    &__nav {
      width: auto;
      margin-top: 0;
    }
  }
}

.nav {
  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: $space-xs;
  }

  &__item {
    margin: 0;
  }

  &__link {
    display: inline-block;
    padding: $space-sm $space-md;
    border-radius: $radius-sm;
    color: $color-text;
    font-weight: 500;
    transition: background-color $transition-base, color $transition-base;

    &:hover {
      background-color: $color-primary;
      color: #fff;
      text-decoration: none;
    }
  }
}
</style>
