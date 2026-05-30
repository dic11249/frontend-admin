import { apiRequest } from '../client'
import type { ApiResource, LoginPayload, LoginResponse, User } from '../types'

export function login(payload: LoginPayload) {
  return apiRequest<ApiResource<LoginResponse>>('/login', {
    method: 'POST',
    auth: false,
    body: JSON.stringify(payload),
  })
}

export function logout() {
  return apiRequest<void>('/logout', {
    method: 'POST',
  })
}

export function me() {
  return apiRequest<ApiResource<User>>('/me')
}
