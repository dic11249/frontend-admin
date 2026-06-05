<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

import { isValidationError } from '@/api/errors'
import type { LoginPayload } from '@/api/types'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive<LoginPayload>({
  email: '',
  password: '',
  token_name: '',
})

const fieldErrors = reactive<Record<string, string | undefined>>({})

const rules: FormRules<LoginPayload> = {
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Enter a valid email address', trigger: 'blur' },
  ],
  password: [{ required: true, message: 'Password is required', trigger: 'blur' }],
}

function clearFieldErrors() {
  Object.keys(fieldErrors).forEach((key) => {
    delete fieldErrors[key]
  })
}

function setFieldErrors(errors: Record<string, string[]>) {
  clearFieldErrors()

  Object.entries(errors).forEach(([key, messages]) => {
    fieldErrors[key] = messages[0]
  })
}

async function handleSubmit() {
  if (submitting.value) {
    return
  }

  clearFieldErrors()
  submitting.value = true

  const valid = await formRef.value?.validate().catch(() => false)

  if (!valid) {
    submitting.value = false
    return
  }

  try {
    await auth.login({
      email: form.email,
      password: form.password,
      token_name: form.token_name?.trim() || undefined,
    })

    const redirect = route.query.redirect
    const target = typeof redirect === 'string' && redirect.length > 0 ? redirect : { name: 'dashboard' }
    await router.replace(target)
  } catch (error) {
    if (isValidationError(error)) {
      setFieldErrors(error.errors)
      return
    }

    ElMessage.error(error instanceof Error ? error.message : 'Unable to sign in right now.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="auth-card">
    <div class="auth-card__intro">
      <p class="auth-shell__eyebrow">Sign in</p>
      <h2>Welcome back</h2>
      <p>Use your admin account to continue into the control panel.</p>
    </div>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      @submit.prevent="handleSubmit"
    >
      <el-form-item label="Email" prop="email" :error="fieldErrors.email">
        <el-input
          v-model="form.email"
          autocomplete="email"
          placeholder="admin@example.com"
          @input="fieldErrors.email = undefined"
        />
      </el-form-item>

      <el-form-item label="Password" prop="password" :error="fieldErrors.password">
        <el-input
          v-model="form.password"
          autocomplete="current-password"
          placeholder="Password"
          show-password
          type="password"
          @input="fieldErrors.password = undefined"
        />
      </el-form-item>

      <el-form-item label="Token name" prop="token_name" :error="fieldErrors.token_name">
        <el-input
          v-model="form.token_name"
          autocomplete="off"
          placeholder="Optional device name"
          @input="fieldErrors.token_name = undefined"
        />
      </el-form-item>

      <el-button
        :loading="submitting"
        type="primary"
        native-type="submit"
        class="auth-card__submit"
      >
        Sign in
      </el-button>
    </el-form>
  </section>
</template>
