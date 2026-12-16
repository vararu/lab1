<script setup>
import { storeToRefs } from "pinia";
import { RouterLink } from "vue-router";
import { useCompareStore } from "@/stores/collection";

defineProps({
  title: {
    type: String,
    default: "Агентство недвижимости"
  },
  subtitle: {
    type: String,
    default: "Квартиры и загородные дома — подбор, сравнение и ипотека"
  }
});

const compareStore = useCompareStore();
const { compareCount } = storeToRefs(compareStore);
</script>

<template>
  <header class="header">
    <div>
      <RouterLink :to="{ name: 'home' }" class="header__brand">
        <h1 class="header__title">{{ title }}</h1>
      </RouterLink>
      <p class="header__subtitle">{{ subtitle }}</p>
    </div>

    <nav class="nav header__nav" aria-label="Основная навигация">
      <ul class="nav__list">
        <li class="nav__item">
          <RouterLink :to="{ name: 'home' }" class="nav__link" exact-active-class="nav__link_active">
            Главная
          </RouterLink>
        </li>
        <li class="nav__item">
          <RouterLink :to="{ name: 'catalog' }" class="nav__link" active-class="nav__link_active">
            Каталог
          </RouterLink>
        </li>
        <li class="nav__item">
          <RouterLink :to="{ name: 'collection' }" class="nav__link" active-class="nav__link_active">
            Сравнение ({{ compareCount }})
          </RouterLink>
        </li>
        <li class="nav__item">
          <RouterLink :to="{ name: 'checkout' }" class="nav__link nav__link_cta" active-class="nav__link_active">
            Ипотека и заявка
          </RouterLink>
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

  &__brand {
    color: inherit;
    text-decoration: none;

    &:hover {
      text-decoration: none;
    }
  }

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
    margin-top: $space-sm;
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
    display: inline-flex;
    align-items: center;
    padding: $space-sm $space-md;
    border-radius: $radius-sm;
    color: $color-text;
    font-weight: 500;
    text-decoration: none;
    transition: background-color $transition-fast, color $transition-fast;

    &:hover {
      background-color: $color-bg;
      color: $color-primary;
      text-decoration: none;
    }

    &_active {
      background-color: $color-primary;
      color: #fff;
      font-weight: 600;

      &:hover {
        background-color: $color-primary-dark;
        color: #fff;
      }
    }

    &_cta {
      border: 1px solid $color-primary;
      background-color: #eff6ff;
      color: $color-primary-dark;
      font-weight: 600;
    }
  }
}
</style>
