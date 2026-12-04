<script setup>
defineProps({
  variant: {
    type: String,
    default: "primary",
    validator: (value) => ["primary", "verified", "neutral"].includes(value)
  }
});
</script>

<template>
  <span class="base-badge" :class="`base-badge_${variant}`">
    <slot />
  </span>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/variables" as *;

.base-badge {
  display: inline-flex;
  align-items: center;
  gap: $space-xs;
  padding: $space-xs $space-sm;
  border-radius: $radius-sm;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.2;

  &_primary {
    background-color: $color-price-bg;
    color: $color-price-text;
    box-shadow: $shadow-sm;
  }

  &_verified {
    background-color: #dcfce7;
    color: #15803d;
    border: 1px solid #86efac;
  }

  &_neutral {
    background-color: $color-bg;
    color: $color-text-muted;
    border: 1px solid $color-border;
  }
}
</style>
