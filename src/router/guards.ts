import type { Router } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

export function registerGuards(router: Router) {
  router.beforeEach(async (to) => {
    const auth = useAuthStore()

    if (!auth.bootstrapped) {
      try {
        await auth.bootstrap()
      } catch {
        if (to.meta.requiresAuth) {
          return { name: 'login', query: { redirect: to.fullPath } }
        }
      }
    }

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }

    if (to.meta.permission && !auth.hasPermission(to.meta.permission)) {
      return { name: 'forbidden' }
    }

    if (to.name === 'login' && auth.isAuthenticated) {
      return { name: 'dashboard' }
    }

    return true
  })
}
