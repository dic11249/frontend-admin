<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import FormActions from '@/components/FormActions.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getPermission, updatePermission } from '@/api/modules/permissions'
import { ApiError, isValidationError } from '@/api/errors'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const saving = ref(false)
const loadError = ref<string | null>(null)
const form = reactive({
  name: '',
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

async function loadPermission() {
  loading.value = true
  loadError.value = null

  try {
    const response = await getPermission(String(route.params.id))
    form.name = response.data.name
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      ElMessage.error('Permission not found.')
      await router.replace({ name: 'permissions.index' })
      return
    }

    loadError.value = error instanceof Error ? error.message : 'Failed to load permission.'
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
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

    await updatePermission(String(route.params.id), { name: form.name })
    await router.replace({ name: 'permissions.index' })
  } catch (error) {
    if (isValidationError(error)) {
      applyValidationErrors(error)
      return
    }

    if (error instanceof Error) {
      ElMessage.error(error.message)
      return
    }

    ElMessage.error('Failed to update permission.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  void loadPermission()
})
</script>

<template>
  <section class="page form-page">
    <PageHeader
      title="Edit Permission"
      description="Update the permission name and keep the RBAC catalog tidy."
    />

    <div v-if="loadError" class="page-status">
      <el-alert
        :title="loadError"
        type="error"
        show-icon
        :closable="false"
      />
      <el-button @click="loadPermission">
        Retry
      </el-button>
    </div>

    <el-card v-else v-loading="loading" class="page-card" shadow="never">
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
          <el-input v-model="form.name" placeholder="e.g. permissions.export" />
        </el-form-item>

        <FormActions
          :submitting="saving"
          :cancel-to="{ name: 'permissions.index' }"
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
</style>
