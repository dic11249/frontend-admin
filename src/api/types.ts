export interface ApiResource<T> {
  data: T
}

export interface PaginationLink {
  url: string | null
  label: string
  active: boolean
}

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  links: PaginationLink[]
  path: string | null
  per_page: number
  to: number | null
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  links: {
    first: string | null
    last: string | null
    prev: string | null
    next: string | null
  }
  meta: PaginationMeta
}

export interface Permission {
  id: number
  name: string
  guard_name: string
  created_at: string
  updated_at: string
}

export interface Role {
  id: number
  name: string
  guard_name: string
  permissions: string[] | string
  created_at: string
  updated_at: string
}

export interface User {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  roles: string[]
  permissions: string[]
  created_at: string
  updated_at: string
}

export interface LoginPayload {
  email: string
  password: string
  token_name?: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface PermissionPayload {
  name: string
}

export interface RolePayload {
  name: string
  permissions: string[]
}

export interface UserCreatePayload {
  name: string
  email: string
  password: string
  password_confirmation: string
  roles: string[]
}

export interface UserUpdatePayload {
  name?: string
  email?: string
  password?: string | null
  password_confirmation?: string | null
  roles?: string[]
}

export interface ValidationErrorResponse {
  message: string
  errors: Record<string, string[]>
}
