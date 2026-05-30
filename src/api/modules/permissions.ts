import { apiRequest } from '../client'
import type { ApiResource, PaginatedResponse, Permission, PermissionPayload } from '../types'

export function listPermissions(page = 1) {
  return apiRequest<PaginatedResponse<Permission>>(`/permissions?page=${page}`)
}

export function getPermission(id: string | number) {
  return apiRequest<ApiResource<Permission>>(`/permissions/${id}`)
}

export function createPermission(payload: PermissionPayload) {
  return apiRequest<ApiResource<Permission>>('/permissions', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updatePermission(id: string | number, payload: PermissionPayload) {
  return apiRequest<ApiResource<Permission>>(`/permissions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deletePermission(id: string | number) {
  return apiRequest<void>(`/permissions/${id}`, {
    method: 'DELETE',
  })
}
