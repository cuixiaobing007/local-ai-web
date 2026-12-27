
<script setup lang="ts">
defineProps<{
  modelValue: string
  generating: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  send: []
}>()

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    emit('send')
  }
}
</script>

<template>
  <footer class="input-area">
    <div class="input-box">
      <el-input
        :model-value="modelValue"
        type="textarea"
        :autosize="{ minRows: 2, maxRows: 6 }"
        resize="none"
        placeholder="向 Local AI 提问……（Enter 发送，Shift + Enter 换行）"
        @update:model-value="emit('update:modelValue', $event)"
        @keydown="handleKeydown"
      />

      <div class="input-toolbar">
        <span class="input-hint">本地模型 · 数据由本机 Ollama 处理</span>

        <el-button
          type="primary"
          :disabled="!modelValue.trim() || generating"
          @click="emit('send')"
        >
          发送 ↑
        </el-button>
      </div>
    </div>

    <div class="disclaimer">
      AI 生成的内容可能存在错误，请结合可靠史料进行判断。
    </div>
  </footer>
</template>

<style scoped>
.input-area {
  flex-shrink: 0;
  padding: 12px 24px 16px;
}

.input-box {
  width: min(100%, 850px);
  margin: 0 auto;
  padding: 12px 14px;
  border: 1px solid #dfe4eb;
  border-radius: 12px;
  background: white;
  box-shadow: 0 3px 12px rgb(0 0 0 / 3%);
}

.input-box :deep(.el-textarea__inner) {
  padding: 6px 4px;
  border: none;
  box-shadow: none;
  color: #344054;
  font-size: 14px;
}

.input-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.input-hint {
  color: #a0a7b2;
  font-size: 11px;
}

.input-toolbar .el-button {
  border-radius: 7px;
}

.disclaimer {
  margin-top: 10px;
  color: #a0a7b2;
  font-size: 11px;
  text-align: center;
}
</style>
