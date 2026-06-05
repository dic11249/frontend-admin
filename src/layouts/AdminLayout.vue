<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Menu, SwitchButton } from '@element-plus/icons-vue'

import { navigationItems } from '@/config/navigation'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const isDesktop = ref(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true)
const isDrawerOpen = ref(false)

const visibleItems = computed(() =>
  navigationItems.filter((item) => auth.hasPermission(item.permission)),
)

const activeRouteName = computed(() => {
  const name = route.name
  return typeof name === 'string' ? name : ''
})

function updateViewportState() {
  isDesktop.value = window.innerWidth >= 1024

  if (isDesktop.value) {
    isDrawerOpen.value = false
  }
}

function openNavigation() {
  isDrawerOpen.value = true
}

function closeNavigation() {
  isDrawerOpen.value = false
}

async function handleLogout() {
  await auth.logout()
  await router.replace({ name: 'login' })
}

async function handleLogoutConfirm() {
  try {
    await ElMessageBox.confirm('Are you sure you want to sign out?', 'Sign out', {
      confirmButtonText: 'Sign out',
      cancelButtonText: 'Cancel',
      type: 'warning',
    })
    await handleLogout()
  } catch {
    // cancelled
  }
}

async function handleSelect(index: string) {
  if (index && index !== activeRouteName.value) {
    await router.push({ name: index })
  }

  closeNavigation()
}

onMounted(() => {
  updateViewportState()
  window.addEventListener('resize', updateViewportState)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateViewportState)
})
</script>

<template>
  <el-container class="admin-shell">
    <el-aside v-if="isDesktop" class="admin-shell__aside" width="272px">
      <div class="admin-shell__brand">
        <p class="admin-shell__eyebrow">RBAC Admin</p>
        <h1>Control center</h1>
      </div>

      <el-menu
        class="admin-shell__menu"
        :default-active="activeRouteName"
        :collapse="false"
        @select="handleSelect"
      >
        <el-menu-item
          v-for="item in visibleItems"
          :key="item.routeName"
          :index="item.routeName"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-drawer
      v-else
      v-model="isDrawerOpen"
      class="admin-shell__drawer"
      direction="ltr"
      size="280px"
      :with-header="false"
    >
      <div class="admin-shell__drawer-panel">
        <div class="admin-shell__brand">
          <p class="admin-shell__eyebrow">RBAC Admin</p>
          <h1>Control center</h1>
        </div>

        <el-menu
          class="admin-shell__menu"
          :default-active="activeRouteName"
          @select="handleSelect"
        >
          <el-menu-item
            v-for="item in visibleItems"
            :key="item.routeName"
            :index="item.routeName"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </el-menu>
      </div>
    </el-drawer>

    <el-container class="admin-shell__content">
      <el-header class="admin-shell__header">
        <div class="admin-shell__header-start">
          <el-button
            v-if="!isDesktop"
            :icon="Menu"
            circle
            plain
            @click="openNavigation"
          />

          <div>
            <p class="admin-shell__eyebrow">Current user</p>
            <strong class="admin-shell__user">{{ auth.user?.name ?? 'Signed in user' }}</strong>
          </div>
        </div>

        <div class="admin-shell__header-end">
          <span class="admin-shell__meta">{{ auth.user?.email }}</span>
          <el-button :icon="SwitchButton" @click="handleLogoutConfirm">Logout</el-button>
        </div>
      </el-header>

      <el-main class="admin-shell__main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>
