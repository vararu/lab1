<script setup>
import { computed } from "vue";
import BaseBadge from "./BaseBadge.vue";

const props = defineProps({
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
  }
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
    :class="{ 'property-card_verified': isVerified }"
  >
    <div class="property-card__media">
      <img
        class="property-card__image"
        :src="imageUrl"
        :alt="`Фото объекта: ${title} по адресу ${address}`"
      />
      <div class="property-card__price-badge">
        <BaseBadge variant="primary">{{ formattedPrice }}</BaseBadge>
      </div>
    </div>

    <div class="property-card__top">
      <BaseBadge :variant="isVerified ? 'verified' : 'neutral'">
        {{ isVerified ? "✓ Объект проверен" : "Стандартная проверка" }}
      </BaseBadge>
    </div>

    <h3 class="property-card__title">{{ title }} — {{ address }}</h3>

    <ul class="property-card__list">
      <li>Площадь: {{ area }} м²</li>
      <li>Этаж / этажность: {{ floor }}</li>
      <li>Цена за м²: <strong>{{ pricePerSquareMeter }}</strong></li>
    </ul>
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
    align-items: center;
    justify-content: flex-start;
  }

  &__title {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
    color: $color-text;
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: $space-xs;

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
}
</style>
