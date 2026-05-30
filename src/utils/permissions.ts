import { useAuthStore } from '@/stores/auth'

export function can(permission?: string): boolean {
  return useAuthStore().hasPermission(permission)
}

export function canAny(permissions: string[]): boolean {
  if (permissions.length === 0) {
    return true
  }

  const auth = useAuthStore()
  return permissions.some((permission) => auth.hasPermission(permission))
}
