<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    submitting?: boolean
    submitLabel?: string
    cancelTo: RouteLocationRaw
  }>(),
  {
    submitting: false,
    submitLabel: 'Save',
  },
)
</script>

<template>
  <div class="form-actions">
    <el-button
      type="primary"
      native-type="submit"
      :loading="submitting"
      :disabled="submitting"
    >
      {{ submitLabel }}
    </el-button>

    <RouterLink :to="cancelTo" custom v-slot="{ navigate }">
      <el-button :disabled="submitting" @click="navigate">
        Cancel
      </el-button>
    </RouterLink>
  </div>
</template>

<style scoped>
.form-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
