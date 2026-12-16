<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { storeToRefs } from "pinia";
import BaseBadge from "@/components/BaseBadge.vue";
import { useCatalogStore } from "@/stores/catalog";
import { useCompareStore } from "@/stores/collection";

const route = useRoute();
const router = useRouter();
const catalogStore = useCatalogStore();
const compareStore = useCompareStore();

const { isLoading } = storeToRefs(catalogStore);
const { compareIds, selectedMortgageId, compareLimitNotice } = storeToRefs(compareStore);

const propertyId = computed(() => Number(route.params.id));
const property = computed(() => catalogStore.getById(propertyId.value));
const activeImage = ref("");

watch(
  property,
  (val) => {
    if (val) {
      activeImage.value = (val.gallery && val.gallery[0]) || val.imageUrl;
    }
  },
  { immediate: true }
);

const isCompared = computed(() => property.value ? compareIds.value.includes(property.value.id) : false);
const isMortgageSelected = computed(() => property.value ? selectedMortgageId.value === property.value.id : false);

const pricePerSqm = computed(() => {
  if (!property.value || !property.value.area) return "0 ₽/м²";
  return `${Math.round(property.value.price / property.value.area).toLocaleString("ru-RU")} ₽/м²`;
});

const handleMortgage = () => {
  if (!property.value) return;
  compareStore.selectForMortgage(property.value.id);
  router.push({ name: "checkout" });
};
</script>

<template>
  <div v-if="isLoading" class="detail-box">
    <p>Загрузка данных объекта...</p>
  </div>

  <article v-else-if="property" class="detail-card">
    <div class="detail-card__top-nav">
      <RouterLink :to="{ name: 'catalog' }" class="detail-card__back">← Назад в каталог</RouterLink>
      <div class="detail-card__badges">
        <BaseBadge :variant="property.isVerified ? 'verified' : 'neutral'">
          {{ property.isVerified ? "✓ Объект проверен" : "Стандартная проверка" }}
        </BaseBadge>
        <BaseBadge variant="neutral">
          {{ property.type === "house" ? "Дом" : "Квартира" }}
        </BaseBadge>
      </div>
    </div>

    <div class="detail-card__grid">
      <div class="detail-card__media">
        <img
          :src="activeImage || property.imageUrl"
          :alt="property.title"
          class="detail-card__main-img"
        />
        <div v-if="property.gallery && property.gallery.length > 1" class="detail-card__thumbs">
          <button
            v-for="img in property.gallery"
            :key="img"
            type="button"
            class="detail-card__thumb-btn"
            :class="{ 'detail-card__thumb-btn_active': activeImage === img }"
            @click="activeImage = img"
          >
            <img :src="img" :alt="property.title" />
          </button>
        </div>
      </div>

      <div class="detail-card__info">
        <h2 class="detail-card__title">{{ property.title }}</h2>
        <p class="detail-card__address">{{ property.address }}</p>
        <p class="detail-card__price">{{ property.price.toLocaleString("ru-RU") }} ₽</p>
        <p class="detail-card__desc">{{ property.description }}</p>

        <dl class="detail-card__specs">
          <div>
            <dt>Площадь</dt>
            <dd>{{ property.area }} м²</dd>
          </div>
          <div>
            <dt>Этаж / этажность</dt>
            <dd>{{ property.floor }}</dd>
          </div>
          <div>
            <dt>Цена за 1 м²</dt>
            <dd>{{ pricePerSqm }}</dd>
          </div>
          <div>
            <dt>ID объекта</dt>
            <dd>#{{ property.id }}</dd>
          </div>
        </dl>

        <ul v-if="property.features && property.features.length" class="detail-card__features">
          <li v-for="feat in property.features" :key="feat">{{ feat }}</li>
        </ul>

        <div v-if="compareLimitNotice" class="detail-card__notice">
          {{ compareLimitNotice }}
        </div>

        <div class="detail-card__actions">
          <button
            type="button"
            class="button"
            @click="compareStore.toggleCompare(property.id)"
          >
            {{ isCompared ? "✓ В сравнении (убрать)" : "Добавить в сравнение" }}
          </button>
          <button
            type="button"
            class="button button--secondary"
            @click="handleMortgage"
          >
            {{ isMortgageSelected ? "✓ Выбран для ипотеки — перейти к заявке" : "Выбрать для ипотеки" }}
          </button>
        </div>
      </div>
    </div>
  </article>

  <div v-else class="detail-box">
    <h2>Объект с ID #{{ propertyId }} не найден</h2>
    <p>Возможно, карточка была удалена или указан некорректный идентификатор в адресной строке.</p>
    <div class="detail-box__actions">
      <RouterLink :to="{ name: 'catalog' }" class="button">Вернуться в каталог</RouterLink>
      <RouterLink :to="{ name: 'not-found', params: { pathMatch: route.path.slice(1) } }" class="button button--secondary">
        Страница 404
      </RouterLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.detail-card,
.detail-box {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-lg;
  display: grid;
  gap: $space-md;
}

.detail-card {
  &__top-nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-sm;
  }

  &__back {
    font-weight: 600;
  }

  &__badges {
    display: flex;
    flex-wrap: wrap;
    gap: $space-xs;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-lg;

    @media (min-width: $bp-tablet) {
      grid-template-columns: 1fr 1fr;
      align-items: start;
    }
  }

  &__media {
    display: grid;
    gap: $space-sm;
  }

  &__main-img {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: $radius-sm;
  }

  &__thumbs {
    display: flex;
    gap: $space-xs;
    flex-wrap: wrap;
  }

  &__thumb-btn {
    padding: 2px;
    border: 2px solid transparent;
    border-radius: $radius-sm;
    background: none;
    cursor: pointer;

    &_active {
      border-color: $color-primary;
    }

    img {
      width: 68px;
      height: 52px;
      object-fit: cover;
      border-radius: 4px;
    }
  }

  &__info {
    display: grid;
    gap: $space-sm;
  }

  &__title {
    margin: 0;
    font-size: 1.5rem;
  }

  &__address {
    margin: 0;
    color: $color-text-muted;
  }

  &__price {
    margin: 0;
    font-size: 1.4rem;
    font-weight: 700;
    color: $color-primary;
  }

  &__desc {
    margin: 0;
    color: $color-text;
  }

  &__specs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: $space-sm;
    margin: $space-xs 0;
    padding: $space-sm;
    background-color: $color-bg;
    border-radius: $radius-sm;

    dt {
      font-size: 0.8rem;
      color: $color-text-muted;
    }

    dd {
      margin: 0;
      font-weight: 700;
    }
  }

  &__features {
    margin: 0;
    padding-left: $space-lg;
    display: grid;
    gap: 4px;
  }

  &__notice {
    background-color: #fef2f2;
    border: 1px solid #ef4444;
    color: #b91c1c;
    padding: $space-sm;
    border-radius: $radius-sm;
    font-size: 0.9rem;
    font-weight: 600;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: $space-sm;
    padding-top: $space-xs;
  }
}

.detail-box {
  text-align: center;
  justify-items: center;

  h2,
  p {
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: $space-sm;
  }
}
</style>
