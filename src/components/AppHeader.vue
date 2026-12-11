<script setup>
defineProps({
  title: {
    type: String,
    default: "Агентство недвижимости"
  },
  subtitle: {
    type: String,
    default: "Найдите квартиру или дом для жизни и инвестиций"
  },
  compareCount: {
    type: Number,
    default: 0
  },
  navItems: {
    type: Array,
    default: () => [
      { label: "Главная", href: "#hero" },
      { label: "Каталог объектов", href: "#catalog" },
      { label: "Сравнение", href: "#compare" },
      { label: "Ипотечный калькулятор", href: "#mortgage" }
    ]
  }
});

const emit = defineEmits(["open-compare"]);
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
        <li class="nav__item">
          <button
            type="button"
            class="nav__compare-btn"
            @click="emit('open-compare')"
          >
            В сравнении: {{ compareCount }}
          </button>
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
    align-items: center;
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

  &__compare-btn {
    display: inline-flex;
    align-items: center;
    padding: $space-sm $space-md;
    border: 1px solid $color-primary;
    border-radius: $radius-sm;
    background-color: #eff6ff;
    color: $color-primary-dark;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: background-color $transition-fast, color $transition-fast;

    &:hover {
      background-color: $color-primary;
      color: #fff;
    }
  }
}
</style>