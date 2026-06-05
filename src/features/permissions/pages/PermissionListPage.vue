<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { EditPen } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import ConfirmDeleteButton from '@/components/ConfirmDeleteButton.vue'
import PageHeader from '@/components/PageHeader.vue'
import { deletePermission, listPermissions } from '@/api/modules/permissions'
import type { Permission } from '@/api/types'
import { permissions } from '@/config/permissions'
import { can } from '@/utils/permissions'

const router = useRouter()
const rows = ref<Permission[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const loadError = ref<string | null>(null)
const deletingId = ref<number | null>(null)

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

async function loadPermissions(targetPage = page.value) {
  loading.value = true
  loadError.value = null

  try {
    const response = await listPermissions(targetPage)
    rows.value = response.data
    page.value = response.meta.current_page
    pageSize.value = response.meta.per_page
    total.value = response.meta.total
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load permissions.'
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
  }
}

function handlePageChange(nextPage: number) {
  void loadPermissions(nextPage)
}

async function handleDelete(row: Permission) {
  deletingId.value = row.id

  try {
    await deletePermission(row.id)

    if (rows.value.length === 1 && page.value > 1) {
      await loadPermissions(page.value - 1)
      return
    }

    await loadPermissions(page.value)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'Failed to delete permission.')
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  void loadPermissions()
})
</script>

<template>
  <section class="page">
    <PageHeader
      title="Permissions"
      description="Review and maintain the permission records used by RBAC."
    >
      <template #actions>
        <el-button
          v-if="can(permissions.permissions.create)"
          type="primary"
          @click="router.push({ name: 'permissions.create' })"
        >
          Create permission
        </el-button>
      </template>
    </PageHeader>

    <div v-if="loadError" class="page-status">
      <el-alert
        :title="loadError"
        type="error"
        show-icon
        :closable="false"
      />
      <el-button @click="loadPermissions(page)">
        Retry
      </el-button>
    </div>

    <el-card v-else class="page-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="rows"
        empty-text="No permissions found."
      >
        <el-table-column prop="id" label="ID" width="100" />
        <el-table-column prop="name" label="Name" min-width="220" />
        <el-table-column prop="guard_name" label="Guard name" min-width="160" />
        <el-table-column label="Created at" min-width="220">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="220" align="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button
                v-if="can(permissions.permissions.update)"
                :icon="EditPen"
                @click="router.push({ name: 'permissions.edit', params: { id: row.id } })"
              >
                Edit
              </el-button>
              <ConfirmDeleteButton
                v-if="can(permissions.permissions.delete)"
                button-text="Delete"
                confirm-title="Delete permission"
                confirm-message="This will permanently delete the permission."
                :loading="deletingId === row.id"
                @confirm="handleDelete(row)"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > pageSize" class="permission-list__pagination">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :current-page="page"
          :page-size="pageSize"
          :total="total"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </section>
</template>

<style scoped>
.page-status {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.permission-list__pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
</style>
