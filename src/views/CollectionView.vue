<script setup>
import { useRouter } from "vue-router";
import PageSection from "@/components/PageSection.vue";
import ComparePanel from "@/components/ComparePanel.vue";
import { useCompareStore } from "@/stores/collection";

const router = useRouter();
const compareStore = useCompareStore();

const handleSelectForMortgage = (id) => {
  compareStore.selectForMortgage(id);
  router.push({ name: "checkout" });
};
</script>

<template>
  <PageSection title="Сравнение выбранных объектов">
    <ComparePanel @select-for-mortgage="handleSelectForMortgage" />
  </PageSection>
</template>
