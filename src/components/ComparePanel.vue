<script setup>
import { storeToRefs } from "pinia";
import { RouterLink } from "vue-router";
import { useCompareStore } from "@/stores/collection";

const emit = defineEmits(["select-for-mortgage"]);

const compareStore = useCompareStore();
const { comparedItems, compareCount, averagePricePerSqm, totalComparePrice } = storeToRefs(compareStore);

const formatCurrency = (val) => `${Math.round(Number(val)).toLocaleString("ru-RU")} ₽`;
const getPricePerSqm = (item) => {
  if (!item.area || item.area <= 0) return "0 ₽/м²";
  return `${Math.round(item.price / item.area).toLocaleString("ru-RU")} ₽/м²`;
};
</script>

<template>
  <div class="compare-panel">
    <div v-if="comparedItems.length > 0" class="compare-panel__content">
      <div class="compare-panel__summary">
        <div class="compare-panel__stat">
          <span class="compare-panel__stat-label">Объектов в сравнении (макс. 4)</span>
          <strong class="compare-panel__stat-value">{{ compareCount }}</strong>
        </div>
        <div class="compare-panel__stat">
          <span class="compare-panel__stat-label">Средняя цена за 1 м²</span>
          <strong class="compare-panel__stat-value compare-panel__stat-value_highlight">
            {{ formatCurrency(averagePricePerSqm) }}/м²
          </strong>
        </div>
        <div class="compare-panel__stat">
          <span class="compare-panel__stat-label">Суммарная стоимость выборки</span>
          <strong class="compare-panel__stat-value">{{ formatCurrency(totalComparePrice) }}</strong>
        </div>
        <button
          type="button"
          class="compare-panel__clear-btn"
          @click="compareStore.clearCompare()"
        >
          Очистить сравнение
        </button>
      </div>

      <div class="compare-panel__table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Объект</th>
              <th>Тип</th>
              <th>Адрес</th>
              <th>Площадь</th>
              <th>Этаж</th>
              <th>Цена</th>
              <th>Цена за м²</th>
              <th>Проверка</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in comparedItems" :key="item.id">
              <td>
                <RouterLink :to="{ name: 'detail', params: { id: item.id } }">
                  <strong>{{ item.title }}</strong>
                </RouterLink>
              </td>
              <td>{{ item.type === "house" ? "Дом" : "Квартира" }}</td>
              <td>{{ item.address }}</td>
              <td>{{ item.area }} м²</td>
              <td>{{ item.floor }}</td>
              <td>{{ formatCurrency(item.price) }}</td>
              <td><strong>{{ getPricePerSqm(item) }}</strong></td>
              <td>{{ item.isVerified ? "✓ Проверен" : "Стандарт" }}</td>
              <td class="compare-table__actions">
                <button
                  type="button"
                  class="compare-table__btn"
                  @click="emit('select-for-mortgage', item.id)"
                >
                  В ипотеку
                </button>
                <button
                  type="button"
                  class="compare-table__btn compare-table__btn_danger"
                  @click="compareStore.removeCompare(item.id)"
                >
                  Убрать
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-else class="compare-panel__empty">
      <p>
        Список сравнения пока пуст. Перейдите в
        <RouterLink :to="{ name: 'catalog' }">каталог</RouterLink>
        и добавьте до 4 объектов, чтобы сравнить цену за м² и выбрать объект для ипотеки.
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.compare-panel {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-md;

  &__content {
    display: grid;
    gap: $space-md;
  }

  &__summary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-md;
    padding: $space-md;
    background-color: $color-bg;
    border-radius: $radius-sm;
    border: 1px solid $color-border;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__stat-label {
    font-size: 0.85rem;
    color: $color-text-muted;
  }

  &__stat-value {
    font-size: 1.15rem;
    color: $color-text;

    &_highlight {
      color: $color-primary;
    }
  }

  &__clear-btn {
    padding: $space-sm $space-md;
    border: 1px solid #fca5a5;
    border-radius: $radius-sm;
    background-color: #fef2f2;
    color: #b91c1c;
    font-weight: 600;
    font-size: 0.9rem;
    font-family: inherit;
    cursor: pointer;
    transition: background-color $transition-fast;

    &:hover {
      background-color: #fee2e2;
    }
  }

  &__table-wrap {
    overflow-x: auto;
  }

  &__empty {
    text-align: center;
    color: $color-text-muted;
    padding: $space-md 0;

    p {
      margin: 0;
    }
  }
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;

  th,
  td {
    padding: $space-sm $space-md;
    text-align: left;
    border-bottom: 1px solid $color-border;
    white-space: nowrap;
  }

  th {
    background-color: $color-bg;
    color: $color-text-muted;
    font-weight: 600;
  }

  tbody tr:hover {
    background-color: #f9fafb;
  }

  &__actions {
    display: flex;
    gap: $space-xs;
  }

  &__btn {
    padding: 4px $space-sm;
    border: 1px solid $color-primary;
    border-radius: $radius-sm;
    background-color: $color-surface;
    color: $color-primary;
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background-color: $color-primary;
      color: #fff;
    }

    &_danger {
      border-color: #fca5a5;
      color: #b91c1c;

      &:hover {
        background-color: #dc2626;
        border-color: #dc2626;
        color: #fff;
      }
    }
  }
}
</style>
