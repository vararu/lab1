<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import PageSection from "./components/PageSection.vue";
import PropertyList from "./components/PropertyList.vue";
import BaseBadge from "./components/BaseBadge.vue";
import { propertiesData } from "./data/properties.js";

const properties = propertiesData;
const verifiedCount = properties.filter((item) => item.isVerified).length;
</script>

<template>
  <AppHeader
    title="Агентство недвижимости"
    subtitle="Найдите квартиру или дом для жизни и инвестиций"
  />

  <main class="main">
    <PageSection section-id="hero" title="Недвижимость без лишних сложностей">
      <p>
        Помогаем подобрать квартиру или загородный дом, оценить стоимость квадратного метра и проверить юридическую чистоту объекта.
      </p>
      <p>
        В каталоге собраны актуальные предложения с указанием адреса, площади, этажности и статуса проверки.
      </p>
      <template #footer>
        <a class="button" href="#catalog">Перейти к каталогу объектов</a>
      </template>
    </PageSection>

    <PageSection section-id="catalog">
      <template #header>
        <h2 class="section-heading">Доступные объекты ({{ properties.length }})</h2>
        <BaseBadge variant="verified">Проверено юристами: {{ verifiedCount }} из {{ properties.length }}</BaseBadge>
      </template>

      <PropertyList :items="properties" />

      <template #footer>
        Цены указаны в рублях. Расчёт стоимости за 1 м² выполняется автоматически для каждого объекта.
      </template>
    </PageSection>

    <PageSection section-id="services" title="Наши услуги">
      <div class="services-grid">
        <article class="service-card">
          <h3 class="service-card__title">Покупка квартиры</h3>
          <p class="service-card__text">Подбор объектов с учетом бюджета, площади и желаемого района.</p>
        </article>
        <article class="service-card">
          <h3 class="service-card__title">Продажа недвижимости</h3>
          <p class="service-card__text">Подготовка объявления, оценка и помощь на всех этапах сделки.</p>
        </article>
        <article class="service-card">
          <h3 class="service-card__title">Ипотечная консультация</h3>
          <p class="service-card__text">Предварительный расчет параметров кредита и списка документов.</p>
        </article>
      </div>
    </PageSection>

    <PageSection section-id="steps" title="Как начать">
      <ol class="steps-list">
        <li>Изучите каталог и обратите внимание на объекты с отметкой «Объект проверен».</li>
        <li>Сравните площадь, этаж, общую стоимость и цену за квадратный метр.</li>
        <li>Обратитесь к специалисту агентства для записи на просмотр.</li>
      </ol>
    </PageSection>
  </main>

  <AppFooter />
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.main {
  grid-area: main;
  width: 100%;
  max-width: $container-max;
  margin: 0 auto;
  padding: $space-lg $space-md;
  display: grid;
  gap: $space-xl;

  @media (min-width: $bp-tablet) {
    padding: $space-xl $space-lg;
  }

  @media (min-width: $bp-desktop) {
    padding: $space-2xl $space-lg;
  }
}

.section-heading {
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

.services-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: $space-md;

  @media (min-width: $bp-tablet) {
    grid-template-columns: repeat(3, 1fr);
    gap: $space-lg;
  }
}

.service-card {
  background-color: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  padding: $space-md;

  &__title {
    margin: 0 0 $space-xs;
    font-size: 1.15rem;
    font-weight: 700;
    color: $color-text;
  }

  &__text {
    margin: 0;
    color: $color-text-muted;
  }
}

.steps-list {
  margin: 0;
  padding-left: $space-lg;
  display: grid;
  gap: $space-xs;
}
</style>
