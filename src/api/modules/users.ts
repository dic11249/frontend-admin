import { apiRequest } from '../client'
import type {
  ApiResource,
  PaginatedResponse,
  User,
  UserCreatePayload,
  UserUpdatePayload,
} from '../types'

export function listUsers(page = 1) {
  return apiRequest<PaginatedResponse<User>>(`/users?page=${page}`)
}

export function getUser(id: string | number) {
  return apiRequest<ApiResource<User>>(`/users/${id}`)
}

export function createUser(payload: UserCreatePayload) {
  return apiRequest<ApiResource<User>>('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateUser(id: string | number, payload: UserUpdatePayload) {
  return apiRequest<ApiResource<User>>(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteUser(id: string | number) {
  return apiRequest<void>(`/users/${id}`, {
    method: 'DELETE',
  })
}
