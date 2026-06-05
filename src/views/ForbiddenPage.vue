<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const targetRoute = computed(() =>
  auth.isAuthenticated ? { name: 'dashboard' } : { name: 'login' },
)

function goBack() {
  router.replace(targetRoute.value)
}
</script>

<template>
  <section class="status-page">
    <el-result icon="error" title="403 Forbidden" sub-title="You do not have access to this page.">
      <template #extra>
        <el-button type="primary" @click="goBack">
          {{ auth.isAuthenticated ? 'Back to dashboard' : 'Go to login' }}
        </el-button>
      </template>
    </el-result>
  </section>
</template>
