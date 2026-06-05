<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <header class="page-header">
    <div class="page-header__copy">
      <h1 class="page-header__title">{{ title }}</h1>
      <p v-if="description" class="page-header__description">
        {{ description }}
      </p>
    </div>

    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-header__copy {
  min-width: 0;
  display: grid;
  gap: 6px;
}

.page-header__title {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.2;
  color: #0f172a;
}

.page-header__description {
  margin: 0;
  max-width: 70ch;
  color: #64748b;
  line-height: 1.5;
}

.page-header__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
  margin-left: auto;
}

@media (max-width: 640px) {
  .page-header__actions {
    width: 100%;
    justify-content: flex-start;
    margin-left: 0;
  }
}
</style>
