
<script setup lang="ts">
withDefaults(
  defineProps<{
    modelName?: string
    modelStatus?: 'online' | 'offline'
  }>(),
  {
    modelName: 'Qwen',
    modelStatus: 'online',
  },
)
</script>

<template>
  <header class="topbar">
    <div class="page-title">智能对话</div>

    <div class="model-info">
      <span class="status-dot" :class="modelStatus"></span>
      <span>{{ modelName }} · 本地模型</span>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 62px;
  flex-shrink: 0;
  padding: 0 28px;
  border-bottom: 1px solid #edf0f3;
}

.page-title {
  font-size: 15px;
  font-weight: 600;
}

.model-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #667085;
  font-size: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.status-dot.online {
  background: #22c55e;
}

.status-dot.offline {
  background: #ef4444;
}
</style>
