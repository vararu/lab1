<script setup>
import { computed } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import PageSection from "@/components/PageSection.vue";
import PropertyList from "@/components/PropertyList.vue";
import { useCatalogStore } from "@/stores/catalog";
import { useCompareStore } from "@/stores/collection";

const route = useRoute();
const router = useRouter();
const catalogStore = useCatalogStore();
const compareStore = useCompareStore();

const { featuredItems, isLoading, error } = storeToRefs(catalogStore);
const { compareCount, submittedApplications } = storeToRefs(compareStore);

const showSubmittedBanner = computed(() => route.query.submitted === "1" && submittedApplications.value.length > 0);

const handleSelectForMortgage = (id) => {
  compareStore.selectForMortgage(id);
  router.push({ name: "checkout" });
};
</script>

<template>
  <div class="home-view">
    <div v-if="showSubmittedBanner" class="home-alert">
      <strong>Заявка на ипотеку отправлена!</strong>
      <span>
        Клиент: {{ submittedApplications[0].clientName }} · Объект: {{ submittedApplications[0].propertyTitle }} · Платёж:
        {{ submittedApplications[0].monthlyPayment.toLocaleString("ru-RU") }} ₽/мес
      </span>
    </div>

    <PageSection title="Подбор квартиры или дома в SPA-каталоге">
      <div class="hero-card">
        <p class="hero-card__lead">
          Актуальные предложения с фильтрацией по площади, типу жилья, цене за квадратный метр, сравнением объектов и расчётом ипотеки.
        </p>
        <div class="hero-card__actions">
          <RouterLink :to="{ name: 'catalog' }" class="button">Перейти в каталог</RouterLink>
          <RouterLink :to="{ name: 'collection' }" class="button button--secondary">
            Сравнение ({{ compareCount }})
          </RouterLink>
          <RouterLink :to="{ name: 'checkout' }" class="button button--secondary">
            Рассчитать ипотеку
          </RouterLink>
        </div>
      </div>
    </PageSection>

    <PageSection title="Проверенные предложения">
      <div v-if="isLoading" class="status-box">Загрузка объектов недвижимости...</div>
      <div v-else-if="error" class="status-box status-box_error">{{ error }}</div>
      <PropertyList
        v-else
        :items="featuredItems"
        @select-for-mortgage="handleSelectForMortgage"
      />
    </PageSection>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.home-view {
  display: grid;
  gap: $space-xl;
}

.home-alert {
  background-color: #dcfce7;
  border: 1px solid #86efac;
  color: #14532d;
  padding: $space-md;
  border-radius: $radius-md;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hero-card {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-lg;
  display: grid;
  gap: $space-md;

  &__lead {
    margin: 0;
    color: $color-text-muted;
    font-size: 1.02rem;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: $space-sm;
  }
}

.status-box {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  padding: $space-lg;
  text-align: center;
  font-weight: 600;

  &_error {
    color: #b91c1c;
    background-color: #fef2f2;
    border-color: #fca5a5;
  }
}
</style>
