<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  ArrowRight,
  Menu,
  Operation,
  SwitchButton,
} from '@element-plus/icons-vue'

import { navigationItems } from '@/config/navigation'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const isDesktop = ref(typeof window !== 'undefined' ? window.innerWidth >= 1024 : true)
const isDrawerOpen = ref(false)
const isSidebarCollapsed = ref(false)

const visibleItems = computed(() =>
  navigationItems.filter((item) => auth.hasPermission(item.permission)),
)

const activeRouteName = computed(() => {
  const name = route.name
  return typeof name === 'string' ? name : ''
})

const currentSection = computed(() => {
  const title = route.meta.title
  return typeof title === 'string' && title.length > 0 ? title : 'Dashboard'
})

const routeTrail = computed(() =>
  route.matched
    .filter(record => typeof record.meta.title === 'string')
    .map(record => ({
      label: String(record.meta.title),
      name: typeof record.name === 'string' ? record.name : '',
    })),
)

const userInitials = computed(() => {
  const name = auth.user?.name?.trim() ?? 'User'
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')
})

const collapseIcon = computed(() => (isSidebarCollapsed.value ? ArrowRight : ArrowLeft))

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

function toggleSidebar() {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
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
    <el-aside
      v-if="isDesktop"
      class="admin-shell__aside"
      :class="{ 'is-collapsed': isSidebarCollapsed }"
      :width="isSidebarCollapsed ? '92px' : '296px'"
    >
      <div class="admin-shell__brand">
        <div class="admin-shell__brand-mark">
          <span>FA</span>
        </div>
        <div v-if="!isSidebarCollapsed" class="admin-shell__brand-copy">
          <p class="admin-shell__eyebrow">RBAC Admin</p>
          <h1>Control center</h1>
        </div>
      </div>

      <div class="admin-shell__rail">
        <el-menu
          class="admin-shell__menu"
          :default-active="activeRouteName"
          :collapse="isSidebarCollapsed"
          :collapse-transition="false"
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

      <button
        class="admin-shell__collapse"
        type="button"
        :aria-label="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :title="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="toggleSidebar"
      >
        <el-icon><component :is="collapseIcon" /></el-icon>
        <span v-if="!isSidebarCollapsed">{{ 'Collapse' }}</span>
      </button>

      <div v-if="!isSidebarCollapsed" class="admin-shell__aside-footer">
        <div class="admin-shell__user-card">
          <div class="admin-shell__avatar">{{ userInitials }}</div>
          <div class="admin-shell__user-copy">
            <strong>{{ auth.user?.name ?? 'Signed in user' }}</strong>
            <span>{{ auth.user?.email ?? 'No email available' }}</span>
          </div>
        </div>
      </div>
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
          <div class="admin-shell__brand-mark">
            <span>FA</span>
          </div>
          <div class="admin-shell__brand-copy">
            <p class="admin-shell__eyebrow">RBAC Admin</p>
            <h1>Control center</h1>
          </div>
        </div>

        <div class="admin-shell__rail">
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

        <div class="admin-shell__drawer-footer">
          <div class="admin-shell__user-card">
            <div class="admin-shell__avatar">{{ userInitials }}</div>
            <div class="admin-shell__user-copy">
              <strong>{{ auth.user?.name ?? 'Signed in user' }}</strong>
              <span>{{ auth.user?.email ?? 'No email available' }}</span>
            </div>
          </div>
        </div>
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

          <div class="admin-shell__titleblock">
            <p class="admin-shell__eyebrow">Workspace</p>
            <div class="admin-shell__heading-row">
              <h2>{{ currentSection }}</h2>
              <el-tag size="small" effect="plain">Authenticated</el-tag>
            </div>
          </div>
        </div>

        <div class="admin-shell__header-end">
          <nav class="admin-shell__breadcrumbs" aria-label="Breadcrumb">
            <span
              v-for="(item, index) in routeTrail"
              :key="item.name || item.label"
              class="admin-shell__breadcrumb-item"
            >
              <span>{{ item.label }}</span>
              <el-icon v-if="index < routeTrail.length - 1">
                <Operation />
              </el-icon>
            </span>
          </nav>

          <span class="admin-shell__meta">{{ auth.user?.email }}</span>
          <el-button :icon="SwitchButton" @click="handleLogoutConfirm">Logout</el-button>
        </div>
      </el-header>

      <el-main class="admin-shell__main">
        <div class="admin-shell__canvas">
          <RouterView />
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>
