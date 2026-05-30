import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { clearStoredToken, getStoredToken, setStoredToken, setUnauthorizedHandler } from '@/api/client'
import { login as loginRequest, logout as logoutRequest, me } from '@/api/modules/auth'
import type { LoginPayload, User } from '@/api/types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getStoredToken())
  const user = ref<User | null>(null)
  const bootstrapped = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const permissions = computed(() => user.value?.permissions ?? [])
  const roles = computed(() => user.value?.roles ?? [])

  async function login(payload: LoginPayload) {
    const response = await loginRequest(payload)
    token.value = response.data.token
    user.value = response.data.user
    setStoredToken(response.data.token)
  }

  async function bootstrap() {
    if (!token.value) {
      bootstrapped.value = true
      return
    }

    try {
      const response = await me()
      user.value = response.data
    } catch (error) {
      clearAuth()
      throw error
    } finally {
      bootstrapped.value = true
    }
  }

  async function logout() {
    try {
      await logoutRequest()
    } finally {
      clearAuth()
    }
  }

  function clearAuth() {
    token.value = null
    user.value = null
    clearStoredToken()
  }

  setUnauthorizedHandler(() => clearAuth())

  function hasPermission(permission?: string) {
    if (!permission) {
      return true
    }

    return permissions.value.includes(permission)
  }

  return {
    token,
    user,
    roles,
    permissions,
    bootstrapped,
    isAuthenticated,
    login,
    bootstrap,
    logout,
    clearAuth,
    hasPermission,
  }
})
