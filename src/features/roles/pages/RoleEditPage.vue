<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import FormActions from '@/components/FormActions.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getRole, updateRole } from '@/api/modules/roles'
import { ApiError, isValidationError } from '@/api/errors'
import type { Permission } from '@/api/types'
import { loadAllPermissions, normalizeRolePermissions } from '../utils'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const loadingPermissions = ref(false)
const saving = ref(false)
const loadError = ref<string | null>(null)
const permissionOptions = ref<Permission[]>([])
const form = reactive({
  name: '',
  permissions: [] as string[],
})
const fieldErrors = ref<Record<string, string[]>>({})

const rules: FormRules = {
  name: [{ required: true, message: 'Name is required', trigger: 'blur' }],
}

function clearFieldErrors() {
  fieldErrors.value = {}
}

function applyValidationErrors(error: ApiError) {
  fieldErrors.value = error.errors
}

async function loadRole() {
  loading.value = true
  loadError.value = null

  try {
    const response = await getRole(String(route.params.id))
    form.name = response.data.name
    form.permissions = normalizeRolePermissions(response.data.permissions)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      ElMessage.error('Role not found.')
      await router.replace({ name: 'roles.index' })
      return
    }

    loadError.value = error instanceof Error ? error.message : 'Failed to load role.'
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
  }
}

async function loadPermissionOptions() {
  loadingPermissions.value = true
  loadError.value = null

  try {
    permissionOptions.value = await loadAllPermissions()
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load permissions.'
    ElMessage.error(loadError.value)
  } finally {
    loadingPermissions.value = false
  }
}

async function loadPage() {
  await loadRole()

  if (!loadError.value) {
    await loadPermissionOptions()
  }
}

async function handleSubmit() {
  if (saving.value) {
    return
  }

  saving.value = true
  clearFieldErrors()

  try {
    const isValid = await formRef.value?.validate().catch(() => false)
    if (!isValid) {
      return
    }

    await updateRole(String(route.params.id), {
      name: form.name,
      permissions: form.permissions,
    })
    await router.replace({ name: 'roles.index' })
  } catch (error) {
    if (isValidationError(error)) {
      applyValidationErrors(error)
      return
    }

    if (error instanceof Error) {
      ElMessage.error(error.message)
      return
    }

    ElMessage.error('Failed to update role.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  void loadPage()
})
</script>

<template>
  <section class="page form-page">
    <PageHeader
      title="Edit Role"
      description="Update the role details and the permissions it controls."
    />

    <div v-if="loadError" class="page-status">
      <el-alert
        :title="loadError"
        type="error"
        show-icon
        :closable="false"
      />
      <el-button @click="loadPage">
        Retry
      </el-button>
    </div>

    <el-card v-else v-loading="loading || loadingPermissions" class="page-card" shadow="never">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="handleSubmit"
      >
        <el-form-item
          label="Name"
          prop="name"
          :error="fieldErrors.name?.[0]"
        >
          <el-input v-model="form.name" placeholder="e.g. content.editor" />
        </el-form-item>

        <el-form-item
          label="Permissions"
          prop="permissions"
          :error="fieldErrors.permissions?.[0]"
        >
          <el-checkbox-group v-model="form.permissions" class="role-permissions__grid">
            <el-checkbox
              v-for="permission in permissionOptions"
              :key="permission.id"
              :label="permission.name"
            >
              {{ permission.name }}
            </el-checkbox>
          </el-checkbox-group>
          <p v-if="!permissionOptions.length && !loadingPermissions" class="role-permissions__empty">
            No permissions available.
          </p>
        </el-form-item>

        <FormActions
          :submitting="saving"
          :cancel-to="{ name: 'roles.index' }"
        />
      </el-form>
    </el-card>
  </section>
</template>

<style scoped>
.page-status {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.role-permissions__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px 16px;
  width: 100%;
}

.role-permissions__empty {
  margin: 8px 0 0;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
</style>
