<template>
  <div class="auth-shell">
    <div class="auth-shell__panel">
      <div class="auth-shell__brand">
        <p class="auth-shell__eyebrow">RBAC Admin</p>
        <h1>Access portal</h1>
        <p>
          Sign in to manage users, roles, and permissions from a single place.
        </p>
      </div>

      <div class="auth-shell__content">
        <RouterView />
      </div>
    </div>
  </div>
</template>
