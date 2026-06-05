import { listPermissions } from '@/api/modules/permissions'
import type { Permission } from '@/api/types'

export function normalizeRolePermissions(value: string[] | string) {
  if (Array.isArray(value)) {
    return value
  }

  return value
    .split(',')
    .map(permission => permission.trim())
    .filter(Boolean)
}

export async function loadAllPermissions() {
  const permissions: Permission[] = []
  let page = 1

  while (true) {
    const response = await listPermissions(page)
    permissions.push(...response.data)

    if (response.meta.current_page >= response.meta.last_page) {
      break
    }

    page += 1
  }

  return permissions
}
