import type { RouteRecordRaw } from 'vue-router'

import { permissions } from '@/config/permissions'

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'login',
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
