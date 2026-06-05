import { Lock, User, UserFilled } from '@element-plus/icons-vue'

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
] as const

