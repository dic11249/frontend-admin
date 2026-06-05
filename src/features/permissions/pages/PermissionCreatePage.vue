<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

import FormActions from '@/components/FormActions.vue'
import PageHeader from '@/components/PageHeader.vue'
import { createPermission } from '@/api/modules/permissions'
import { ApiError, isValidationError } from '@/api/errors'

const router = useRouter()
const formRef = ref<FormInstance>()
const saving = ref(false)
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

    await createPermission({ name: form.name })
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

    ElMessage.error('Failed to create permission.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="page form-page">
    <PageHeader
      title="Create Permission"
      description="Add a new permission record for the RBAC catalog."
    />

    <el-card class="page-card" shadow="never">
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
