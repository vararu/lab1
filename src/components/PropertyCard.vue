<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import BaseBadge from "./BaseBadge.vue";

const props = defineProps({
  id: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    default: "apartment"
  },
  title: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  area: {
    type: Number,
    required: true
  },
  floor: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  imageUrl: {
    type: String,
    default: "/images/1.jpg"
  },
  isCompared: {
    type: Boolean,
    default: false
  },
  isMortgageSelected: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["toggle-compare", "select-for-mortgage"]);

const typeLabel = computed(() => {
  return props.type === "house" ? "Дом" : "Квартира";
});

const formattedPrice = computed(() => {
  return `${Number(props.price).toLocaleString("ru-RU")} ₽`;
});

const pricePerSquareMeter = computed(() => {
  if (!props.area || props.area <= 0) return "0 ₽/м²";
  const perMeter = Math.round(props.price / props.area);
  return `${perMeter.toLocaleString("ru-RU")} ₽/м²`;
});
</script>

<template>
  <article
    class="property-card"
    :class="{
      'property-card_verified': isVerified,
      'property-card_compared': isCompared
    }"
  >
    <div class="property-card__media">
      <RouterLink :to="{ name: 'detail', params: { id: id } }">
        <img
          class="property-card__image"
          :src="imageUrl"
          :alt="`Фото объекта: ${title} по адресу ${address}`"
        />
      </RouterLink>
      <div class="property-card__price-badge">
        <BaseBadge variant="primary">{{ formattedPrice }}</BaseBadge>
      </div>
    </div>

    <div class="property-card__top">
      <BaseBadge :variant="isVerified ? 'verified' : 'neutral'">
        {{ isVerified ? "✓ Объект проверен" : "Стандартная проверка" }}
      </BaseBadge>
      <BaseBadge variant="neutral">{{ typeLabel }}</BaseBadge>
    </div>

    <h3 class="property-card__title">
      <RouterLink :to="{ name: 'detail', params: { id: id } }" class="property-card__title-link">
        {{ title }} — {{ address }}
      </RouterLink>
    </h3>

    <ul class="property-card__list">
      <li>Площадь: {{ area }} м²</li>
      <li>Этаж / этажность: {{ floor }}</li>
      <li>Цена за м²: <strong>{{ pricePerSquareMeter }}</strong></li>
    </ul>

    <div class="property-card__actions">
      <button
        type="button"
        class="property-card__btn"
        :class="{ 'property-card__btn_active': isCompared }"
        @click="emit('toggle-compare', id)"
      >
        {{ isCompared ? "✓ В сравнении" : "Сравнить" }}
      </button>

      <button
        type="button"
        class="property-card__btn property-card__btn_secondary"
        :class="{ 'property-card__btn_selected': isMortgageSelected }"
        @click="emit('select-for-mortgage', id)"
      >
        {{ isMortgageSelected ? "✓ В ипотеке" : "В ипотеку" }}
      </button>
    </div>

    <RouterLink :to="{ name: 'detail', params: { id: id } }" class="property-card__detail-link">
      Подробнее об объекте →
    </RouterLink>
  </article>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.property-card {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  overflow: hidden;
  padding: $space-md;
  display: flex;
  flex-direction: column;
  gap: $space-sm;
  transition: box-shadow $transition-base, transform $transition-base, border-color $transition-base;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  &_verified {
    border: 2px solid #22c55e;
    background-color: #fafffc;
  }

  &_compared {
    box-shadow: 0 0 0 2px $color-primary, $shadow-md;
  }

  &__media {
    position: relative;
    overflow: hidden;
    border-radius: $radius-sm;
  }

  &__image {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    transition: transform $transition-base;
  }

  &:hover &__image {
    transform: scale(1.04);
  }

  &__price-badge {
    position: absolute;
    top: $space-sm;
    right: $space-sm;
    z-index: 2;
  }

  &__top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-xs;
  }

  &__title {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: $color-text;
  }

  &__title-link {
    color: inherit;
    text-decoration: none;

    &:hover {
      color: $color-primary;
      text-decoration: underline;
    }
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: $space-xs;
    flex-grow: 1;

    li {
      padding-left: $space-md;
      position: relative;
      color: $color-text;

      &::before {
        content: "•";
        position: absolute;
        left: 0;
        color: $color-primary;
        font-weight: 700;
      }
    }
  }

  &__actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: $space-sm;
    margin-top: $space-xs;
    padding-top: $space-sm;
    border-top: 1px solid $color-border;
  }

  &__btn {
    padding: $space-sm;
    border: 1px solid $color-primary;
    border-radius: $radius-sm;
    background-color: $color-surface;
    color: $color-primary;
    font-size: 0.88rem;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background-color $transition-fast, color $transition-fast, border-color $transition-fast;

    &:hover {
      background-color: $color-primary;
      color: #fff;
    }

    &_active {
      background-color: $color-primary;
      color: #fff;
    }

    &_secondary {
      border-color: $color-border;
      background-color: $color-bg;
      color: $color-text;

      &:hover {
        background-color: #e5e7eb;
        border-color: #d1d5db;
        color: $color-text;
      }
    }

    &_selected {
      border-color: #16a34a;
      background-color: #dcfce7;
      color: #15803d;

      &:hover {
        background-color: #bbf7d0;
        color: #15803d;
      }
    }
  }

  &__detail-link {
    font-size: 0.9rem;
    font-weight: 600;
    color: $color-primary;
    text-align: center;
    padding-top: 2px;
  }
}
</style>
