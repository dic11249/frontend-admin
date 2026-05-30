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
