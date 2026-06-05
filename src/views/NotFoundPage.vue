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
    <el-result icon="warning" title="404 Not Found" sub-title="We could not find that page.">
      <template #extra>
        <el-button type="primary" @click="goBack">
          {{ auth.isAuthenticated ? 'Back to dashboard' : 'Go to login' }}
        </el-button>
      </template>
    </el-result>
  </section>
</template>
