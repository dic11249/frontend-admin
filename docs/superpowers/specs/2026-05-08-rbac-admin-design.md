# RBAC Admin Design

Date: 2026-05-08
Project: frontend-admin

## Goal

Build a general-purpose RBAC backend administration frontend using Vue 3, Pinia, Vue Router, and Element Plus.

The first version must support authentication, responsive admin navigation, permission-aware routing and menus, and CRUD management for users, roles, and permissions using the existing Laravel API at `http://backend-admin.test/api`.

## Current Context

The frontend project is currently a Vue starter application with Vite, TypeScript, Pinia, and Vue Router already installed. Element Plus is not installed yet.

The backend OpenAPI document exposes these resources:

- Auth: `POST /login`, `POST /logout`, `GET /me`
- Permissions: `GET/POST /permissions`, `GET/PUT/DELETE /permissions/{permission}`
- Roles: `GET/POST /roles`, `GET/PUT/DELETE /roles/{role}`
- Users: `GET/POST /users`, `GET/PUT/DELETE /users/{user}`

The API uses bearer token authentication and Laravel-style JSON responses with `data`, paginator `meta`, and validation error payloads.

## Chosen Approach

Use a modular RBAC admin architecture.

The frontend will establish a reusable foundation before implementing each resource page:

- A typed API layer for auth, users, roles, and permissions.
- A Pinia auth store for token, current user, roles, and permissions.
- Route meta and navigation config for permission-aware access control.
- A responsive admin layout using Element Plus.
- Feature modules for users, roles, and permissions.

This keeps the first version maintainable while avoiding the cost of OpenAPI code generation during the initial build. The API layer will be structured so generated clients can be introduced later.

## Architecture

Recommended source structure:

```text
src/
  api/
    client.ts
    errors.ts
    types.ts
    modules/
      auth.ts
      permissions.ts
      roles.ts
      users.ts
  components/
    PageHeader.vue
    ConfirmDeleteButton.vue
    FormActions.vue
  config/
    navigation.ts
    permissions.ts
  features/
    permissions/
      pages/
        PermissionCreatePage.vue
        PermissionEditPage.vue
        PermissionListPage.vue
    roles/
      pages/
        RoleCreatePage.vue
        RoleEditPage.vue
        RoleListPage.vue
    users/
      pages/
        UserCreatePage.vue
        UserEditPage.vue
        UserListPage.vue
  layouts/
    AuthLayout.vue
    AdminLayout.vue
  router/
    index.ts
    guards.ts
    routes.ts
  stores/
    auth.ts
  utils/
    permissions.ts
  views/
    DashboardPage.vue
    ForbiddenPage.vue
    LoginPage.vue
    NotFoundPage.vue
```

The exact file layout can be adjusted during implementation if Vue or Element Plus conventions make a smaller structure clearer.

## Routing And Permissions

Routes are split into public and protected areas.

Public routes:

- `/login`

Protected routes:

- `/`
- `/users`
- `/users/create`
- `/users/:id/edit`
- `/roles`
- `/roles/create`
- `/roles/:id/edit`
- `/permissions`
- `/permissions/create`
- `/permissions/:id/edit`
- `/403`
- `/404`

Protected routes use route meta:

```ts
meta: {
  requiresAuth: true,
  permission: 'users.view'
}
```

The application will keep a centralized permission map for routes, navigation items, and action buttons. The sidebar only displays navigation items the current user can access. If a user directly enters a URL they cannot access, the router displays the 403 page.

Frontend permission checks are for user experience only. The backend remains the final authorization authority.

## Authentication Flow

The token is stored in `sessionStorage`, not `localStorage`.

Login flow:

1. Submit email, password, and optional token name to `POST /login`.
2. Store the returned bearer token in `sessionStorage`.
3. Store the returned user, roles, and permissions in the auth store.
4. Redirect to the dashboard or the originally requested protected route.

Application boot flow:

1. If no token exists, protected routes redirect to `/login`.
2. If a token exists but no user is loaded, call `GET /me`.
3. If `/me` succeeds, restore the auth store and continue.
4. If `/me` returns 401, clear auth state and redirect to `/login`.

Logout flow:

1. Call `POST /logout`.
2. Clear token and auth state.
3. Redirect to `/login`.

## API Layer

The API layer will be hand-written and typed for the first version.

It should provide:

- A shared HTTP client with `baseURL = http://backend-admin.test/api`.
- Bearer token injection from the auth store or token storage.
- Normalized response parsing for `data`, paginator `meta`, and errors.
- Typed modules for auth, users, roles, and permissions.

Core types include:

- `User`
- `Role`
- `Permission`
- `PaginatedResponse<T>`
- `ValidationErrorResponse`
- create/update payload types for each resource

The structure should leave room for future OpenAPI code generation by keeping handwritten modules behind a small service interface.

## Layout And UI

Use Element Plus as the primary UI library.

The admin shell uses a hybrid responsive layout:

- Desktop: left sidebar, top header, main content area.
- Narrow screens: collapsible drawer or compact navigation pattern.

The header includes the current user name and logout action.

The sidebar is generated from the centralized navigation config and filtered by permissions.

Pages should use practical admin patterns:

- Page title and primary action in a shared page header.
- Element Plus tables for lists.
- Element Plus forms for create/edit pages.
- Element Plus pagination wired to Laravel paginator metadata.
- Confirm dialog before destructive deletes.

The UI should be quiet, dense enough for admin work, and optimized for repeated use.

## Feature Scope

Dashboard:

- Shows current user identity.
- Shows available modules based on permissions.

Users:

- List users with pagination.
- Create user with name, email, password, password confirmation, and roles.
- Edit user with name, email, optional password fields, and roles.
- Delete user with confirmation.
- Show validation errors from the API.

Roles:

- List roles with pagination.
- Create role with name and permissions.
- Edit role with name and permissions.
- Delete role with confirmation.
- Show validation errors from the API.

Permissions:

- List permissions with pagination.
- Create permission with name.
- Edit permission with name.
- Delete permission with confirmation.
- Show validation errors from the API.

Search and filtering are out of scope for the first version unless the backend API exposes supported query parameters.

## Error Handling

API errors are normalized in one place.

Behavior:

- `401`: clear auth state and redirect to `/login`.
- `403`: show an authorization message or route to `/403`.
- `404`: show a not-found page or resource-not-found state.
- `422`: map backend validation errors to form fields.
- Other errors: show an Element Plus message with a generic failure message.

Pages should not duplicate raw API error parsing.

## Testing And Verification

First-version verification focuses on build correctness and manual workflow coverage.

Required checks:

- `npm run build`
- Login succeeds and stores token in `sessionStorage`.
- Refreshing a protected page restores auth through `/me`.
- Logout clears session state.
- Sidebar hides unauthorized modules.
- Direct access to unauthorized routes shows `/403`.
- Users, roles, and permissions list/create/edit/delete flows work.
- 422 validation errors display on forms.
- 401 responses return the user to login.

Automated tests can be added later with Vitest or Playwright after the first working RBAC admin is in place.

## Non-Goals

The first version will not include:

- OpenAPI code generation.
- Search or filters not supported by the API.
- Theme customization beyond a clean Element Plus admin baseline.
- Advanced dashboard analytics.
- Multi-tenant behavior.
- Persistent login across browser restarts.

## Implementation Notes

Implementation should start by replacing the Vue starter screen with the app shell and foundational services, then add feature modules one at a time.

Suggested sequence:

1. Install and wire Element Plus.
2. Create typed API client and auth module.
3. Create auth store and session token persistence.
4. Create route definitions and route guards.
5. Create admin and auth layouts.
6. Build login, dashboard, 403, and 404 pages.
7. Build permissions CRUD.
8. Build roles CRUD with permission assignment.
9. Build users CRUD with role assignment.
10. Run build and workflow verification.
