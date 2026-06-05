<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { EditPen } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import ConfirmDeleteButton from '@/components/ConfirmDeleteButton.vue'
import PageHeader from '@/components/PageHeader.vue'
import { deleteUser, listUsers } from '@/api/modules/users'
import type { User } from '@/api/types'
import { permissions } from '@/config/permissions'
import { can } from '@/utils/permissions'

const router = useRouter()
const rows = ref<User[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const loadError = ref<string | null>(null)
const deletingId = ref<number | null>(null)

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function getRolesPreview(user: User) {
  const preview = user.roles.slice(0, 3)
  const remaining = user.roles.length - preview.length

  return { preview, remaining }
}

async function loadUsers(targetPage = page.value) {
  loading.value = true
  loadError.value = null

  try {
    const response = await listUsers(targetPage)
    rows.value = response.data
    page.value = response.meta.current_page
    pageSize.value = response.meta.per_page
    total.value = response.meta.total
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Failed to load users.'
    ElMessage.error(loadError.value)
  } finally {
    loading.value = false
  }
}

function handlePageChange(nextPage: number) {
  void loadUsers(nextPage)
}

async function handleDelete(row: User) {
  deletingId.value = row.id

  try {
    await deleteUser(row.id)

    if (rows.value.length === 1 && page.value > 1) {
      await loadUsers(page.value - 1)
      return
    }

    await loadUsers(page.value)
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'Failed to delete user.')
  } finally {
    deletingId.value = null
  }
}

onMounted(() => {
  void loadUsers()
})
</script>

<template>
  <section class="page">
    <PageHeader
      title="Users"
      description="Review and manage the user accounts that can sign into the system."
    >
      <template #actions>
        <el-button
          v-if="can(permissions.users.create)"
          type="primary"
          @click="router.push({ name: 'users.create' })"
        >
          Create user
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
      <el-button @click="loadUsers(page)">
        Retry
      </el-button>
    </div>

    <el-card v-else class="page-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="rows"
        empty-text="No users found."
      >
        <el-table-column prop="id" label="ID" width="100" />
        <el-table-column prop="name" label="Name" min-width="220" />
        <el-table-column prop="email" label="Email" min-width="260" />
        <el-table-column label="Roles" min-width="280">
          <template #default="{ row }">
            <div class="user-roles">
              <el-tag
                v-for="roleName in getRolesPreview(row).preview"
                :key="roleName"
                size="small"
                effect="plain"
              >
                {{ roleName }}
              </el-tag>
              <span v-if="getRolesPreview(row).remaining > 0" class="user-roles__more">
                +{{ getRolesPreview(row).remaining }} more
              </span>
              <span v-if="getRolesPreview(row).preview.length === 0" class="user-roles__empty">
                No roles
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
                v-if="can(permissions.users.update)"
                :icon="EditPen"
                @click="router.push({ name: 'users.edit', params: { id: row.id } })"
              >
                Edit
              </el-button>
              <ConfirmDeleteButton
                v-if="can(permissions.users.delete)"
                button-text="Delete"
                confirm-title="Delete user"
                confirm-message="This will permanently delete the user."
                :loading="deletingId === row.id"
                @confirm="handleDelete(row)"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > pageSize" class="user-list__pagination">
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

.user-roles {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.user-roles__more,
.user-roles__empty {
  color: var(--shell-text-muted);
  font-size: 12px;
}

.user-list__pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
}
</style>
