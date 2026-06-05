<script setup lang="ts">
import { ElMessageBox } from 'element-plus'

const props = withDefaults(
  defineProps<{
    buttonText?: string
    confirmTitle?: string
    confirmMessage?: string
    disabled?: boolean
    loading?: boolean
  }>(),
  {
    buttonText: 'Delete',
    confirmTitle: 'Delete item',
    confirmMessage: 'Are you sure you want to delete this item?',
    disabled: false,
    loading: false,
  },
)

const emit = defineEmits<{
  confirm: []
}>()

async function handleClick() {
  if (props.disabled || props.loading) {
    return
  }

  try {
    await ElMessageBox.confirm(props.confirmMessage, props.confirmTitle, {
      confirmButtonText: props.buttonText,
      cancelButtonText: 'Cancel',
      type: 'warning',
      autofocus: false,
      distinguishCancelAndClose: true,
    })
    emit('confirm')
  } catch {
    // cancelled or closed
  }
}
</script>

<template>
  <el-button
    type="danger"
    :disabled="disabled"
    :loading="loading"
    @click="handleClick"
  >
    {{ buttonText }}
  </el-button>
</template>
