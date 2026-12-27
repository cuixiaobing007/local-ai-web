
<script setup lang="ts">
import type { Conversation } from '../../types/chat'

defineProps<{
  conversations: Conversation[]
  activeConversationId: number | null
}>()

const emit = defineEmits<{
  create: []
  select: [id: number]
}>()
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <div class="brand">
        <div class="brand-icon">AI</div>
        <span>Local AI</span>
      </div>
      <span class="sidebar-subtitle">本地智能助手</span>
    </div>

    <div class="sidebar-actions">
      <el-button type="primary" class="new-chat-button" @click="emit('create')">
        <span class="plus-icon">＋</span>
        新建对话
      </el-button>
    </div>

    <div class="conversation-section">
      <div class="section-title">最近对话</div>

      <div
        v-for="conversation in conversations"
        :key="conversation.id"
        class="conversation-item"
        :class="{ active: activeConversationId === conversation.id }"
        @click="emit('select', conversation.id)"
      >
        <span class="conversation-icon">◷</span>
        <span class="conversation-title">{{ conversation.title }}</span>
      </div>

      <el-empty
        v-if="conversations.length === 0"
        description="暂无历史对话"
        :image-size="70"
      />
    </div>

    <div class="sidebar-footer">
      <div class="user-avatar">U</div>
      <div class="user-info">
        <div class="user-name">Local User</div>
        <div class="user-desc">本地模型工作空间</div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  width: 260px;
  flex-shrink: 0;
  background: #f7f8fa;
  border-right: 1px solid #e9ebef;
}

.sidebar-header {
  padding: 24px 20px 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #20232a;
  font-size: 19px;
  font-weight: 700;
}

.brand-icon,
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  color: white;
  background: #2563eb;
  font-size: 13px;
  font-weight: 700;
}

.sidebar-subtitle {
  display: block;
  margin: 10px 0 0 44px;
  color: #9299a5;
  font-size: 12px;
}

.sidebar-actions {
  padding: 20px 16px;
}

.new-chat-button {
  width: 100%;
  height: 40px;
  border-radius: 8px;
}

.plus-icon {
  margin-right: 6px;
  font-size: 18px;
}

.conversation-section {
  flex: 1;
  overflow-y: auto;
  padding: 0 12px;
}

.section-title {
  padding: 8px;
  color: #969da8;
  font-size: 12px;
}

.conversation-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 10px;
  margin-bottom: 4px;
  border-radius: 7px;
  color: #515967;
  font-size: 13px;
  cursor: pointer;
}

.conversation-item:hover {
  background: #eceff3;
}

.conversation-item.active {
  color: #2563eb;
  background: #e8efff;
}

.conversation-icon {
  font-size: 16px;
}

.conversation-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sidebar-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border-top: 1px solid #e9ebef;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #64748b;
}

.user-name {
  color: #303846;
  font-size: 13px;
  font-weight: 600;
}

.user-desc {
  margin-top: 4px;
  color: #9aa1ac;
  font-size: 11px;
}
</style>
