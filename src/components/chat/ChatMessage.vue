
<script setup lang="ts">
import type { ChatMessage as ChatMessageType } from '../../types/chat'

defineProps<{
  message: ChatMessageType
}>()
</script>

<template>
  <div class="message-row" :class="message.role">
    <div class="message-avatar">
      {{ message.role === 'user' ? 'U' : 'AI' }}
    </div>

    <div class="message-body">
      <div class="message-role">
        {{ message.role === 'user' ? '你' : 'Local AI' }}
      </div>

      <div class="message-text">{{ message.content }}</div>
    </div>
  </div>
</template>

<style scoped>
.message-row {
  display: flex;
  gap: 14px;
  margin-bottom: 30px;
}

.message-avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: white;
  background: #64748b;
  font-size: 11px;
  font-weight: 700;
}

.message-row.assistant .message-avatar {
  background: #2563eb;
}

.message-body {
  flex: 1;
  min-width: 0;
}

.message-role {
  margin: 5px 0 10px;
  color: #344054;
  font-size: 13px;
  font-weight: 600;
}

.message-text {
  color: #414b5b;
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
