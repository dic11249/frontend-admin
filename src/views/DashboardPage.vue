<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, User } from '@element-plus/icons-vue'

import { navigationItems } from '@/config/navigation'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const visibleItems = computed(() =>
  navigationItems.filter((item) => auth.hasPermission(item.permission)),
)

function openModule(routeName: string) {
  router.push({ name: routeName })
}
</script>

<template>
  <section class="page dashboard-page">
    <div class="dashboard-page__summary">
      <div>
        <p class="page-kicker">Dashboard</p>
        <h1>Current account and module entry points</h1>
        <p>
          Review the signed-in identity and jump into the areas you are allowed to manage.
        </p>
      </div>

      <el-card class="dashboard-page__identity" shadow="never">
        <template #header>
          <div class="dashboard-page__identity-header">
            <el-icon><User /></el-icon>
            <span>Current user</span>
          </div>
        </template>

        <dl class="dashboard-page__identity-grid">
          <div>
            <dt>Name</dt>
            <dd>{{ auth.user?.name ?? 'Unknown' }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{{ auth.user?.email ?? 'Unknown' }}</dd>
          </div>
          <div>
            <dt>Roles</dt>
            <dd>{{ auth.roles.length > 0 ? auth.roles.join(', ') : 'None assigned' }}</dd>
          </div>
          <div>
            <dt>Permissions</dt>
            <dd>{{ auth.permissions.length }} granted</dd>
          </div>
        </dl>
      </el-card>
    </div>

    <div class="dashboard-page__grid">
      <el-card
        v-for="item in visibleItems"
        :key="item.routeName"
        class="dashboard-page__module"
        shadow="hover"
        @click="openModule(item.routeName)"
      >
        <div class="dashboard-page__module-icon">
          <el-icon><component :is="item.icon" /></el-icon>
        </div>

        <div class="dashboard-page__module-body">
          <h2>{{ item.label }}</h2>
          <p>Open the {{ item.label.toLowerCase() }} area and continue the admin flow.</p>
        </div>

        <el-button text :icon="ArrowRight">Open</el-button>
      </el-card>

      <el-empty
        v-if="visibleItems.length === 0"
        class="dashboard-page__empty"
        description="No modules are available for this account."
      />
    </div>
  </section>
</template>
