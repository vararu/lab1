<script setup>
defineProps({
  filters: {
    type: Object,
    required: true
  },
  totalCount: {
    type: Number,
    required: true
  },
  filteredCount: {
    type: Number,
    required: true
  }
});

const emit = defineEmits(["reset-filters"]);
</script>

<template>
  <section class="filter-bar" aria-label="Фильтрация и сортировка каталога">
    <div class="filter-bar__grid">
      <div class="filter-bar__field">
        <label class="filter-bar__label" for="search-input">Поиск по названию или адресу</label>
        <input
          id="search-input"
          v-model.trim="filters.searchQuery"
          type="text"
          class="filter-bar__control"
          placeholder="Например: Солнечная или Лесной"
        />
      </div>

      <div class="filter-bar__field">
        <label class="filter-bar__label" for="type-select">Тип объекта</label>
        <select
          id="type-select"
          v-model="filters.propertyType"
          class="filter-bar__control"
        >
          <option value="all">Все объекты</option>
          <option value="apartment">Квартира</option>
          <option value="house">Дом</option>
        </select>
      </div>

      <div class="filter-bar__field">
        <label class="filter-bar__label" for="area-min">Площадь от (м²)</label>
        <input
          id="area-min"
          v-model.number="filters.minArea"
          type="number"
          min="0"
          step="5"
          class="filter-bar__control"
          placeholder="От"
        />
      </div>

      <div class="filter-bar__field">
        <label class="filter-bar__label" for="area-max">Площадь до (м²)</label>
        <input
          id="area-max"
          v-model.number="filters.maxArea"
          type="number"
          min="0"
          step="5"
          class="filter-bar__control"
          placeholder="До"
        />
      </div>

      <div class="filter-bar__field">
        <label class="filter-bar__label" for="sort-select">Сортировка</label>
        <select
          id="sort-select"
          v-model="filters.sortBy"
          class="filter-bar__control"
        >
          <option value="default">По умолчанию</option>
          <option value="price-asc">Цена: по возрастанию</option>
          <option value="price-desc">Цена: по убыванию</option>
          <option value="area-asc">Площадь: по возрастанию</option>
          <option value="area-desc">Площадь: по убыванию</option>
        </select>
      </div>
    </div>

    <div class="filter-bar__bottom">
      <label class="filter-bar__checkbox">
        <input
          v-model="filters.onlyVerified"
          type="checkbox"
        />
        <span>Только проверенные объекты</span>
      </label>

      <div class="filter-bar__meta">
        <span class="filter-bar__counter">
          Найдено: <strong>{{ filteredCount }}</strong> из {{ totalCount }}
        </span>
        <button
          type="button"
          class="filter-bar__reset-btn"
          @click="emit('reset-filters')"
        >
          Сбросить фильтры
        </button>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.filter-bar {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-md;
  display: grid;
  gap: $space-md;

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-md;

    @media (min-width: $bp-tablet) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (min-width: $bp-desktop) {
      grid-template-columns: 2fr 1.2fr 1fr 1fr 1.5fr;
    }
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: $space-xs;
  }

  &__label {
    font-size: 0.85rem;
    font-weight: 600;
    color: $color-text-muted;
  }

  &__control {
    width: 100%;
    padding: $space-sm $space-md;
    border: 1px solid $color-border;
    border-radius: $radius-sm;
    background-color: $color-surface;
    color: $color-text;
    font-size: 0.95rem;
    font-family: inherit;
    transition: border-color $transition-fast, box-shadow $transition-fast;

    &:focus {
      outline: none;
      border-color: $color-primary;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    }
  }

  &__bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-md;
    padding-top: $space-sm;
    border-top: 1px solid $color-border;
  }

  &__checkbox {
    display: inline-flex;
    align-items: center;
    gap: $space-sm;
    font-weight: 600;
    color: $color-text;
    cursor: pointer;
    user-select: none;

    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      accent-color: $color-primary;
      cursor: pointer;
    }
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: $space-md;
  }

  &__counter {
    font-size: 0.92rem;
    color: $color-text-muted;
  }

  &__reset-btn {
    padding: $space-xs $space-md;
    border: 1px solid $color-border;
    border-radius: $radius-sm;
    background-color: $color-bg;
    color: $color-text;
    font-size: 0.9rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color $transition-fast, border-color $transition-fast;

    &:hover {
      background-color: #e5e7eb;
      border-color: #d1d5db;
    }
  }
}
</style>
