# RBAC Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vue 3 + Pinia + Vue Router + Element Plus RBAC admin frontend with authentication, permission-aware navigation, and CRUD pages for users, roles, and permissions.

**Architecture:** Use a modular feature layout. Shared API, auth, router guards, permission helpers, layouts, and reusable UI components are built first; resource modules then reuse those foundations. API calls are handwritten and typed, with structure kept stable for future OpenAPI code generation.

**Tech Stack:** Vue 3, TypeScript, Vite, Pinia, Vue Router, Element Plus, `fetch`, sessionStorage, Laravel bearer token API at `http://backend-admin.test/api`.

---

## Reference Spec

- `docs/superpowers/specs/2026-05-08-rbac-admin-design.md`
- `docs/superpowers/specs/2026-05-08-rbac-admin-design.zh-TW.md`

## File Responsibility Map

- `package.json`: add Element Plus dependencies if the install command updates it.
- `src/main.ts`: install Pinia, router, Element Plus, and global Element Plus CSS.
- `src/App.vue`: render only the active route.
- `src/assets/base.css`: reset starter theme into neutral app-wide CSS variables.
- `src/assets/main.css`: global admin layout and utility styles.
- `src/api/types.ts`: shared API response, paginator, resource, and payload types.
- `src/api/errors.ts`: normalize API errors into predictable app errors.
- `src/api/client.ts`: shared fetch client with bearer token injection and JSON/error handling.
- `src/api/modules/auth.ts`: login, logout, and me API calls.
- `src/api/modules/permissions.ts`: permission CRUD API calls.
- `src/api/modules/roles.ts`: role CRUD API calls.
- `src/api/modules/users.ts`: user CRUD API calls.
- `src/stores/auth.ts`: token persistence, current user, permissions, login/logout/bootstrap actions.
- `src/utils/permissions.ts`: `can()` and `canAny()` helpers.
- `src/config/permissions.ts`: canonical permission names for routes and buttons.
- `src/config/navigation.ts`: sidebar items filtered by permissions.
- `src/router/routes.ts`: route records and route meta.
- `src/router/guards.ts`: auth and permission guard.
- `src/router/index.ts`: create router and attach guards.
- `src/layouts/AuthLayout.vue`: centered public auth shell.
- `src/layouts/AdminLayout.vue`: responsive sidebar/header/content shell.
- `src/components/PageHeader.vue`: reusable title/actions header.
- `src/components/FormActions.vue`: reusable form submit/cancel row.
- `src/components/ConfirmDeleteButton.vue`: reusable delete confirmation button.
- `src/views/LoginPage.vue`: login form.
- `src/views/DashboardPage.vue`: current user and authorized module entry page.
- `src/views/ForbiddenPage.vue`: 403 page.
- `src/views/NotFoundPage.vue`: 404 page.
- `src/features/permissions/pages/*`: permissions list/create/edit.
- `src/features/roles/pages/*`: roles list/create/edit with permission assignment.
- `src/features/users/pages/*`: users list/create/edit with role assignment.

## Permissions Convention

Use these frontend permission strings in config:

```ts
export const permissions = {
  users: {
    view: 'users.view',
    create: 'users.create',
    update: 'users.update',
    delete: 'users.delete',
  },
  roles: {
    view: 'roles.view',
    create: 'roles.create',
    update: 'roles.update',
    delete: 'roles.delete',
  },
  permissions: {
    view: 'permissions.view',
    create: 'permissions.create',
    update: 'permissions.update',
    delete: 'permissions.delete',
  },
} as const
```

If the backend returns different permission names, update only `src/config/permissions.ts` and route/navigation references.

---

### Task 1: Install Element Plus And Reset Starter Shell

**Files:**
- Modify: `package.json`
- Modify: `src/main.ts`
- Modify: `src/App.vue`
- Modify: `src/assets/base.css`
- Modify: `src/assets/main.css`

- [ ] **Step 1: Install UI dependencies**

Run:

```powershell
npm install element-plus @element-plus/icons-vue
```

Expected: `package.json` and `package-lock.json` include `element-plus` and `@element-plus/icons-vue`.

- [ ] **Step 2: Replace `src/main.ts`**

Use:

```ts
import './assets/main.css'
import 'element-plus/dist/index.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
```

- [ ] **Step 3: Replace `src/App.vue`**

Use:

```vue
<template>
  <RouterView />
</template>
```

- [ ] **Step 4: Replace `src/assets/base.css`**

Use:

```css
:root {
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  color: #1f2937;
  background: #f3f4f6;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button,
input,
textarea,
select {
  font: inherit;
}
```

- [ ] **Step 5: Replace `src/assets/main.css`**

Use:

```css
@import './base.css';

#app {
  min-height: 100vh;
}

a {
  color: inherit;
  text-decoration: none;
}

.page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-card {
  border-radius: 8px;
}

.table-actions {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.form-page {
  max-width: 760px;
}
```

- [ ] **Step 6: Verify starter shell compiles**

Run:

```powershell
npm run build
```

Expected: build succeeds, or only fails because later tasks have not yet added referenced files. At this point there should be no missing import from this task.

- [ ] **Step 7: Commit**

```powershell
git add package.json package-lock.json src/main.ts src/App.vue src/assets/base.css src/assets/main.css
git commit -m "feat: install element plus shell"
```

---

### Task 2: Create Typed API Foundation

**Files:**
- Create: `src/api/types.ts`
- Create: `src/api/errors.ts`
- Create: `src/api/client.ts`

- [ ] **Step 1: Create `src/api/types.ts`**

Use:

```ts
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
  id: string
  name: string
  guard_name: string
  created_at: string
  updated_at: string
}

export interface Role {
  id: string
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
```

- [ ] **Step 2: Create `src/api/errors.ts`**

Use:

```ts
import type { ValidationErrorResponse } from './types'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function isValidationError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 422
}

export function normalizeApiError(status: number, payload: unknown): ApiError {
  if (isValidationPayload(payload)) {
    return new ApiError(payload.message, status, payload.errors)
  }

  if (isMessagePayload(payload)) {
    return new ApiError(payload.message, status)
  }

  return new ApiError('Request failed. Please try again.', status)
}

function isValidationPayload(payload: unknown): payload is ValidationErrorResponse {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    'errors' in payload
  )
}

function isMessagePayload(payload: unknown): payload is { message: string } {
  return typeof payload === 'object' && payload !== null && 'message' in payload
}
```

- [ ] **Step 3: Create `src/api/client.ts`**

Use:

```ts
import { normalizeApiError } from './errors'

const API_BASE_URL = 'http://backend-admin.test/api'
const TOKEN_KEY = 'frontend-admin-token'

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

interface RequestOptions extends RequestInit {
  auth?: boolean
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers)
  const token = getStoredToken()

  headers.set('Accept', 'application/json')

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (options.auth !== false && token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await parseJson(response)

  if (!response.ok) {
    throw normalizeApiError(response.status, payload)
  }

  return payload as T
}

async function parseJson(response: Response): Promise<unknown> {
  const text = await response.text()
  return text ? JSON.parse(text) : null
}
```

- [ ] **Step 4: Run type check**

Run:

```powershell
npm run type-check
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/api/types.ts src/api/errors.ts src/api/client.ts
git commit -m "feat: add typed api foundation"
```

---

### Task 3: Add API Modules

**Files:**
- Create: `src/api/modules/auth.ts`
- Create: `src/api/modules/permissions.ts`
- Create: `src/api/modules/roles.ts`
- Create: `src/api/modules/users.ts`

- [ ] **Step 1: Create `src/api/modules/auth.ts`**

Use:

```ts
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
```

- [ ] **Step 2: Create `src/api/modules/permissions.ts`**

Use:

```ts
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
```

- [ ] **Step 3: Create `src/api/modules/roles.ts`**

Use:

```ts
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
```

- [ ] **Step 4: Create `src/api/modules/users.ts`**

Use:

```ts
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
```

- [ ] **Step 5: Run type check**

Run:

```powershell
npm run type-check
```

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add src/api/modules/auth.ts src/api/modules/permissions.ts src/api/modules/roles.ts src/api/modules/users.ts
git commit -m "feat: add rbac api modules"
```

---

### Task 4: Add Auth Store And Permission Helpers

**Files:**
- Create: `src/stores/auth.ts`
- Create: `src/config/permissions.ts`
- Create: `src/utils/permissions.ts`

- [ ] **Step 1: Create `src/config/permissions.ts`**

Use the permission convention block from this plan.

- [ ] **Step 2: Create `src/stores/auth.ts`**

Use:

```ts
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { clearStoredToken, getStoredToken, setStoredToken } from '@/api/client'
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
```

- [ ] **Step 3: Create `src/utils/permissions.ts`**

Use:

```ts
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
```

- [ ] **Step 4: Run type check**

Run:

```powershell
npm run type-check
```

Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add src/stores/auth.ts src/config/permissions.ts src/utils/permissions.ts
git commit -m "feat: add auth store and permission helpers"
```

---

### Task 5: Create Routes And Guards

**Files:**
- Modify: `src/router/index.ts`
- Create: `src/router/routes.ts`
- Create: `src/router/guards.ts`
- Modify: `env.d.ts`

- [ ] **Step 1: Add route meta typing to `env.d.ts`**

Use:

```ts
/// <reference types="vite/client" />

import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    permission?: string
    title?: string
  }
}
```

- [ ] **Step 2: Create `src/router/routes.ts`**

Use routes for `/login`, admin child routes, `/403`, and catch-all `/404`. Import page components with lazy imports except login and dashboard if preferred.

- [ ] **Step 3: Create `src/router/guards.ts`**

Use:

```ts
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
```

- [ ] **Step 4: Replace `src/router/index.ts`**

Use:

```ts
import { createRouter, createWebHistory } from 'vue-router'
import { registerGuards } from './guards'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

registerGuards(router)

export default router
```

- [ ] **Step 5: Run type check**

Run:

```powershell
npm run type-check
```

Expected: any failures are only missing page/layout imports that will be created in Task 6. If missing imports appear, continue to Task 6 before committing.

---

### Task 6: Create Layouts And Base Views

**Files:**
- Create: `src/config/navigation.ts`
- Create: `src/layouts/AuthLayout.vue`
- Create: `src/layouts/AdminLayout.vue`
- Create: `src/views/LoginPage.vue`
- Create: `src/views/DashboardPage.vue`
- Create: `src/views/ForbiddenPage.vue`
- Create: `src/views/NotFoundPage.vue`
- Complete: `src/router/routes.ts`

- [ ] **Step 1: Create `src/config/navigation.ts`**

Use:

```ts
import { User, UserFilled, Lock } from '@element-plus/icons-vue'
import { permissions } from './permissions'

export const navigationItems = [
  {
    label: 'Users',
    routeName: 'users.index',
    permission: permissions.users.view,
    icon: User,
  },
  {
    label: 'Roles',
    routeName: 'roles.index',
    permission: permissions.roles.view,
    icon: UserFilled,
  },
  {
    label: 'Permissions',
    routeName: 'permissions.index',
    permission: permissions.permissions.view,
    icon: Lock,
  },
]
```

- [ ] **Step 2: Create `AuthLayout.vue`**

Use a centered Element Plus card with `<RouterView />`.

- [ ] **Step 3: Create `AdminLayout.vue`**

Use Element Plus container, aside, header, menu, and main. Filter `navigationItems` with `auth.hasPermission(item.permission)`. Include current user name and logout button.

- [ ] **Step 4: Create base views**

Create `LoginPage.vue`, `DashboardPage.vue`, `ForbiddenPage.vue`, and `NotFoundPage.vue`. Login submits to `auth.login()`, redirects to `route.query.redirect` or dashboard, and maps validation errors into the form.

- [ ] **Step 5: Complete `src/router/routes.ts`**

Use:

```ts
import type { RouteRecordRaw } from 'vue-router'
import { permissions } from '@/config/permissions'

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('@/views/LoginPage.vue'),
        meta: { title: 'Login' },
      },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardPage.vue'),
        meta: { title: 'Dashboard' },
      },
      {
        path: 'users',
        name: 'users.index',
        component: () => import('@/features/users/pages/UserListPage.vue'),
        meta: { title: 'Users', permission: permissions.users.view },
      },
      {
        path: 'users/create',
        name: 'users.create',
        component: () => import('@/features/users/pages/UserCreatePage.vue'),
        meta: { title: 'Create User', permission: permissions.users.create },
      },
      {
        path: 'users/:id/edit',
        name: 'users.edit',
        component: () => import('@/features/users/pages/UserEditPage.vue'),
        meta: { title: 'Edit User', permission: permissions.users.update },
      },
      {
        path: 'roles',
        name: 'roles.index',
        component: () => import('@/features/roles/pages/RoleListPage.vue'),
        meta: { title: 'Roles', permission: permissions.roles.view },
      },
      {
        path: 'roles/create',
        name: 'roles.create',
        component: () => import('@/features/roles/pages/RoleCreatePage.vue'),
        meta: { title: 'Create Role', permission: permissions.roles.create },
      },
      {
        path: 'roles/:id/edit',
        name: 'roles.edit',
        component: () => import('@/features/roles/pages/RoleEditPage.vue'),
        meta: { title: 'Edit Role', permission: permissions.roles.update },
      },
      {
        path: 'permissions',
        name: 'permissions.index',
        component: () => import('@/features/permissions/pages/PermissionListPage.vue'),
        meta: { title: 'Permissions', permission: permissions.permissions.view },
      },
      {
        path: 'permissions/create',
        name: 'permissions.create',
        component: () => import('@/features/permissions/pages/PermissionCreatePage.vue'),
        meta: { title: 'Create Permission', permission: permissions.permissions.create },
      },
      {
        path: 'permissions/:id/edit',
        name: 'permissions.edit',
        component: () => import('@/features/permissions/pages/PermissionEditPage.vue'),
        meta: { title: 'Edit Permission', permission: permissions.permissions.update },
      },
      {
        path: '403',
        name: 'forbidden',
        component: () => import('@/views/ForbiddenPage.vue'),
        meta: { title: 'Forbidden' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundPage.vue'),
  },
]
```

- [ ] **Step 6: Run type check**

Run:

```powershell
npm run type-check
```

Expected: failures are only missing feature page imports from Tasks 8-10. Continue before committing if missing feature imports block type check.

---

### Task 7: Create Shared Page Components

**Files:**
- Create: `src/components/PageHeader.vue`
- Create: `src/components/FormActions.vue`
- Create: `src/components/ConfirmDeleteButton.vue`

- [ ] **Step 1: Create `PageHeader.vue`**

Use props `title`, `description`, and an `actions` slot.

- [ ] **Step 2: Create `FormActions.vue`**

Use props `submitting`, `submitLabel`, and `cancelTo`; render primary submit and cancel router button.

- [ ] **Step 3: Create `ConfirmDeleteButton.vue`**

Use Element Plus `ElMessageBox.confirm`; emit `confirm` after confirmation.

- [ ] **Step 4: Run type check**

Run:

```powershell
npm run type-check
```

Expected: PASS after feature pages exist, or only missing feature page imports if Tasks 8-10 are not complete.

---

### Task 8: Build Permissions CRUD

**Files:**
- Create: `src/features/permissions/pages/PermissionListPage.vue`
- Create: `src/features/permissions/pages/PermissionCreatePage.vue`
- Create: `src/features/permissions/pages/PermissionEditPage.vue`

- [ ] **Step 1: Create list page**

List permissions with `listPermissions(page)`, Element Plus table columns `id`, `name`, `guard_name`, `created_at`, and action buttons gated by `permissions.permissions.update/delete`.

- [ ] **Step 2: Create create page**

Use Element Plus form with `name`. Submit to `createPermission`, display 422 errors from `ApiError.errors`, and redirect to `permissions.index`.

- [ ] **Step 3: Create edit page**

Load by route param with `getPermission(id)`, edit `name`, submit to `updatePermission`, display 422 errors, and redirect to `permissions.index`.

- [ ] **Step 4: Verify permissions flow**

Run:

```powershell
npm run type-check
```

Expected: no errors from permissions pages.

- [ ] **Step 5: Commit**

```powershell
git add src/features/permissions src/router src/config src/components
git commit -m "feat: add permissions crud"
```

---

### Task 9: Build Roles CRUD

**Files:**
- Create: `src/features/roles/pages/RoleListPage.vue`
- Create: `src/features/roles/pages/RoleCreatePage.vue`
- Create: `src/features/roles/pages/RoleEditPage.vue`

- [ ] **Step 1: Create list page**

List roles with `listRoles(page)`, Element Plus table columns `id`, `name`, `guard_name`, `permissions`, `created_at`, and action buttons gated by `permissions.roles.update/delete`.

- [ ] **Step 2: Create create page**

Load all assignable permissions by requesting `listPermissions(1)`. Use Element Plus form with `name` and checkbox group for permissions. Submit to `createRole`.

- [ ] **Step 3: Create edit page**

Load role by `getRole(id)` and permissions by `listPermissions(1)`. Normalize `role.permissions` into `string[]` before binding. Submit to `updateRole`.

- [ ] **Step 4: Verify roles flow**

Run:

```powershell
npm run type-check
```

Expected: no errors from roles pages.

- [ ] **Step 5: Commit**

```powershell
git add src/features/roles
git commit -m "feat: add roles crud"
```

---

### Task 10: Build Users CRUD

**Files:**
- Create: `src/features/users/pages/UserListPage.vue`
- Create: `src/features/users/pages/UserCreatePage.vue`
- Create: `src/features/users/pages/UserEditPage.vue`

- [ ] **Step 1: Create list page**

List users with `listUsers(page)`, Element Plus table columns `id`, `name`, `email`, `roles`, `created_at`, and action buttons gated by `permissions.users.update/delete`.

- [ ] **Step 2: Create create page**

Load assignable roles with `listRoles(1)`. Use form fields `name`, `email`, `password`, `password_confirmation`, and checkbox group `roles`. Submit to `createUser`.

- [ ] **Step 3: Create edit page**

Load user by `getUser(id)` and roles by `listRoles(1)`. Use fields `name`, `email`, optional `password`, optional `password_confirmation`, and checkbox group `roles`. Submit to `updateUser`, sending null passwords only when both password fields are empty.

- [ ] **Step 4: Verify users flow**

Run:

```powershell
npm run type-check
```

Expected: no errors from users pages.

- [ ] **Step 5: Commit**

```powershell
git add src/features/users
git commit -m "feat: add users crud"
```

---

### Task 11: Final Build And Manual Verification

**Files:**
- Modify only files needed to fix issues found by verification.

- [ ] **Step 1: Run formatter**

Run:

```powershell
npm run format
```

Expected: Prettier formats `src/`.

- [ ] **Step 2: Run production build**

Run:

```powershell
npm run build
```

Expected: type-check and Vite build pass.

- [ ] **Step 3: Start dev server**

Run:

```powershell
npm run dev
```

Expected: Vite prints a local URL, usually `http://localhost:5173/`.

- [ ] **Step 4: Manual workflow checks**

Verify:

- Login stores token in `sessionStorage`.
- Refreshing a protected page restores user through `/me`.
- Logout clears token and returns to `/login`.
- Sidebar hides unauthorized modules.
- Direct access to unauthorized routes shows `/403`.
- Permissions list/create/edit/delete works.
- Roles list/create/edit/delete with permission assignment works.
- Users list/create/edit/delete with role assignment works.
- 422 validation errors appear beside forms.
- 401 responses clear auth and return to login.

- [ ] **Step 5: Commit verification fixes**

If verification required code changes:

```powershell
git add src package.json package-lock.json
git commit -m "fix: polish rbac admin workflows"
```

If no code changes were required, do not create an empty commit.

---

## Plan Self-Review

- Spec coverage: Authentication, sessionStorage token persistence, `/me` bootstrap, responsive admin layout, permission-aware routing, sidebar filtering, Users/Roles/Permissions CRUD, normalized errors, 403/404 handling, and build/manual verification are covered by Tasks 1-11.
- Red-flag scan: No banned tokens or intentionally blank implementation steps were found.
- Type consistency: Resource names and permission names are consistent across API types, route names, navigation config, and CRUD task descriptions.
