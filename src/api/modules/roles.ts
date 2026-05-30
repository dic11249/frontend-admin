import { apiRequest } from '../client'
import type { ApiResource, PaginatedResponse, Role, RolePayload } from '../types'

export function listRoles(page = 1) {
  return apiRequest<PaginatedResponse<Role>>(`/roles?page=${page}`)
}

export function getRole(id: string | number) {
  return apiRequest<ApiResource<Role>>(`/roles/${id}`)
}

export function createRole(payload: RolePayload) {
  return apiRequest<ApiResource<Role>>('/roles', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateRole(id: string | number, payload: Partial<RolePayload>) {
  return apiRequest<ApiResource<Role>>(`/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteRole(id: string | number) {
  return apiRequest<void>(`/roles/${id}`, {
    method: 'DELETE',
  })
}
