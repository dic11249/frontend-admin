<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { EditPen } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import ConfirmDeleteButton from '@/components/ConfirmDeleteButton.vue'
import PageHeader from '@/components/PageHeader.vue'
import { deleteRole, listRoles } from '@/api/modules/roles'
import type { Role } from '@/api/types'
import { permissions } from '@/config/permissions'
import { can } from '@/utils/permissions'
import { normalizeRolePermissions } from '../utils'

const router = useRouter()
const rows = ref<Role[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const loadError = ref<string | null>(null)
const deletingId = ref<number | null>(null)

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function getPermissionPreview(role: Role) {
  const permissionNames = normalizeRolePermissions(role.permissions)
  const preview = permissionNames.slice(0, 3)
  const remaining = permissionNames.length - preview.length

  return { preview, remaining }
}

async function loadRoles(targetPage = page.value) {
  loading.value = true
  loadError.value = null

  try {
    const response = await listRoles(targetPage)
    rows.value = response.data
    page.value = response.meta.current_page
    pageSize.value = response.meta.per_page
    total.value = response.meta.total
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load roles.'
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
  }
}

function handlePageChange(nextPage: number) {
  void loadRoles(nextPage)
}

async function handleDelete(row: Role) {
  deletingId.value = row.id

  try {
    await deleteRole(row.id)

    if (rows.value.length === 1 && page.value > 1) {
      await loadRoles(page.value - 1)
      return
    }

    await loadRoles(page.value)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'Failed to delete role.')
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  void loadRoles()
})
</script>

<template>
  <section class="page">
    <PageHeader
      title="Roles"
      description="Review and maintain the role catalog used by RBAC."
    >
      <template #actions>
        <el-button
          v-if="can(permissions.roles.create)"
          type="primary"
          @click="router.push({ name: 'roles.create' })"
        >
          Create role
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
      <el-button @click="loadRoles(page)">
        Retry
      </el-button>
    </div>

    <el-card v-else class="page-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="rows"
        empty-text="No roles found."
      >
        <el-table-column prop="id" label="ID" width="100" />
        <el-table-column prop="name" label="Name" min-width="220" />
        <el-table-column prop="guard_name" label="Guard name" min-width="160" />
        <el-table-column label="Permissions" min-width="280">
          <template #default="{ row }">
            <div class="role-permissions">
              <el-tag
                v-for="permissionName in getPermissionPreview(row).preview"
                :key="permissionName"
                size="small"
                effect="plain"
              >
                {{ permissionName }}
              </el-tag>
              <span v-if="getPermissionPreview(row).remaining > 0" class="role-permissions__more">
                +{{ getPermissionPreview(row).remaining }} more
              </span>
              <span v-if="getPermissionPreview(row).preview.length === 0" class="role-permissions__empty">
                No permissions
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="Created at" min-width="220">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="Actions" width="220" align="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button
                v-if="can(permissions.roles.update)"
                :icon="EditPen"
                @click="router.push({ name: 'roles.edit', params: { id: row.id } })"
              >
                Edit
              </el-button>
              <ConfirmDeleteButton
                v-if="can(permissions.roles.delete)"
                button-text="Delete"
                confirm-title="Delete role"
                confirm-message="This will permanently delete the role."
                :loading="deletingId === row.id"
                @confirm="handleDelete(row)"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > pageSize" class="role-list__pagination">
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

.role-permissions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.role-permissions__more,
.role-permissions__empty {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.role-list__pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
</style>
