
<script setup lang="ts">
import { computed, nextTick, ref, reactive } from 'vue'

import ConversationSidebar from '../components/sidebar/ConversationSidebar.vue'
import ChatHeader from '../components/chat/ChatHeader.vue'
import ChatMessage from '../components/chat/ChatMessage.vue'
import ChatInput from '../components/chat/ChatInput.vue'

import type { Conversation, ChatMessage as ChatMessageType } from '../types/chat'

import { streamChat } from '../api/chat'

// 前端会话 ID -> 后端会话 ID
const backendConversationIds = ref<Record<number, string | null>>({

})

const conversations = ref<Conversation[]>([
  { id: 1, title: '秦始皇统一六国的历史意义', updatedAt: '刚刚' },
  { id: 2, title: '唐朝的经济与文化发展', updatedAt: '昨天' },
  { id: 3, title: '明朝灭亡的主要原因', updatedAt: '12月20日' },
])

const abortController = ref<AbortController | null>(null)

const activeConversationId = ref<number | null>(1)
const inputText = ref('')
const isGenerating = ref(false)
const messageContainer = ref<HTMLElement | null>(null)

const messagesMap = ref<Record<number, ChatMessageType[]>>({
  1: [
    {
      id: 1,
      role: 'user',
      content: '秦始皇统一六国的历史意义是什么？',
    },
    {
      id: 2,
      role: 'assistant',
      content:
        '秦始皇统一六国是中国历史上具有深远影响的事件。\n\n主要历史意义包括：\n\n1. 结束长期分裂，建立统一国家。\n2. 推行郡县制，加强中央集权。\n3. 统一文字、货币和度量衡。\n4. 为后世统一多民族国家的发展奠定基础。\n\n同时，秦朝的统治也伴随着沉重赋役和严厉法律，需要结合不同史料综合评价。',
    },
  ],
  2: [
    {
      id: 3,
      role: 'user',
      content: '唐朝经济繁荣体现在哪些方面？',
    },
    {
      id: 4,
      role: 'assistant',
      content: '唐朝经济繁荣主要体现在农业、手工业和商业等方面。',
    },
  ],
  3: [
    {
      id: 5,
      role: 'user',
      content: '明朝为什么会灭亡？',
    },
    {
      id: 6,
      role: 'assistant',
      content: '明朝灭亡是多种因素共同作用的结果。',
    },
  ],
})

const currentMessages = computed(() => {
  if (activeConversationId.value === null) return []

  return messagesMap.value[activeConversationId.value] ?? []
})

function createConversation() {
  const id = Date.now()

  conversations.value.unshift({
    id,
    title: '新对话',
    updatedAt: '刚刚',
  })

  messagesMap.value[id] = []
  backendConversationIds.value[id] = null
  activeConversationId.value = id
  inputText.value = ''
  
}

function selectConversation(id: number) {
  activeConversationId.value = id
  inputText.value = ''
}

function scrollToBottom() {
  nextTick(() => {
    const container = messageContainer.value

    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}


async function sendMessage(content: string = inputText.value) {
  const userMessage = content.trim()

  if (!userMessage || isGenerating.value) {
    return
  }

  if (activeConversationId.value === null) {
    createConversation()
  }

  const conversationId = activeConversationId.value

  if (conversationId === null) {
    return
  }

  const messages =
    messagesMap.value[conversationId] ??
    (messagesMap.value[conversationId] = [])

  // 添加用户消息
  messages.push({
    id: Date.now(),
    role: 'user',
    content: userMessage,
  })

  // 创建一条空的 AI 消息，后续持续追加内容
  const assistantMessage: ChatMessageType = reactive({
    id: Date.now(),
    role: 'assistant' as const,
    content: '',
    })

  messages.push(assistantMessage)

  inputText.value = ''
  isGenerating.value = true

  const controller = new AbortController()
  abortController.value = controller

  await scrollToBottom()

  try {
    await streamChat(
      {
        conversationId:
          backendConversationIds.value[conversationId] ?? null,
        systemPrompt: '你是一名专业、严谨的 AI 助手。',
        userMessage,
      },
      (event) => {
        // 保存后端会话 ID
        if (event.conversationId) {
          backendConversationIds.value[conversationId] =
            event.conversationId
        }

        switch (event.type) {
          case 'token':
            assistantMessage.content += event.content ?? ''
            void scrollToBottom()
            break

          case 'done':
            break

          case 'error':
            throw new Error(
              event.content || '模型生成失败',
            )

          default:
            console.warn('未知 SSE 事件:', event)
        }
      },
      controller.signal,
    )

    if (!assistantMessage.content.trim()) {
      assistantMessage.content = '模型没有返回内容。'
    }

    // 更新会话标题
    const conversation = conversations.value.find(
      (item) => item.id === conversationId,
    )

    if (conversation && conversation.title === '新对话') {
      conversation.title =
        userMessage.length > 20
          ? `${userMessage.slice(0, 20)}...`
          : userMessage
    }

    if (conversation) {
      conversation.updatedAt = new Date().toLocaleString()
    }
  } catch (error) {
    if (controller.signal.aborted) {
      if (!assistantMessage.content) {
        assistantMessage.content = '已停止生成。'
      }
    } else {
      console.error('SSE 聊天请求失败:', error)

      assistantMessage.content +=
        `\n\n请求失败：${
          error instanceof Error ? error.message : '未知错误'
        }`
    }
  } finally {
    if (abortController.value === controller) {
      abortController.value = null
    }

    isGenerating.value = false
    await scrollToBottom()
  }
}
</script>

<template>
  <div class="chat-layout">
    <ConversationSidebar
      :conversations="conversations"
      :active-conversation-id="activeConversationId"
      @create="createConversation"
      @select="selectConversation"
    />

    <main class="main-content">
      <ChatHeader model-name="Qwen" model-status="online" />

      <section class="chat-content" ref="messageContainer">
        <div v-if="currentMessages.length === 0" class="welcome">
          <div class="welcome-icon">✦</div>
          <h1>有什么可以帮你？</h1>
          <p>
            我是你的本地 AI 助手，可以帮助你研究中国历史、分析资料和解答问题。
          </p>

          <div class="suggestions">
            <button
              class="suggestion-card"
              @click="sendMessage('秦朝统一六国的历史背景是什么？')"
            >
              <strong>历史研究</strong>
              <span>秦朝统一六国的历史背景是什么？</span>
            </button>

            <button
              class="suggestion-card"
              @click="sendMessage('分析唐朝由盛转衰的主要原因。')"
            >
              <strong>历史分析</strong>
              <span>分析唐朝由盛转衰的主要原因。</span>
            </button>
          </div>
        </div>

        <div v-else class="message-list">
          <ChatMessage
            v-for="message in currentMessages"
            :key="message.id"
            :message="message"
          />

          <div v-if="isGenerating" class="message-row assistant">
            
          </div>
        </div>
      </section>

      <ChatInput
        v-model="inputText"
        :generating="isGenerating"
        @send="sendMessage()"
      />
    </main>
  </div>
</template>

<style scoped>
.chat-layout {
  display: flex;
  width: 100%;
  height: 100vh;
  min-width: 700px;
  overflow: hidden;
  background: #ffffff;
}

.main-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px 20px;
}

.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  text-align: center;
}

.welcome-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: #eaf0ff;
  color: #2563eb;
  font-size: 30px;
}

.welcome h1 {
  margin: 22px 0 10px;
  font-size: 25px;
  color: #202938;
}

.welcome p {
  max-width: 500px;
  color: #8a93a1;
  font-size: 14px;
  line-height: 1.8;
}

.suggestions {
  display: grid;
  grid-template-columns: repeat(2, minmax(180px, 1fr));
  gap: 12px;
  width: min(100%, 560px);
  margin-top: 28px;
}

.suggestion-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  text-align: left;
  border: 1px solid #e7eaf0;
  border-radius: 10px;
  background: white;
  cursor: pointer;
}

.suggestion-card:hover {
  border-color: #93b4ff;
  background: #f8faff;
}

.suggestion-card strong {
  color: #344054;
  font-size: 13px;
}

.suggestion-card span {
  color: #8a93a1;
  font-size: 12px;
}

.message-list {
  width: min(100%, 850px);
  margin: 0 auto;
}

/* 模拟生成中的动画 */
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
  background: #2563eb;
  font-size: 11px;
  font-weight: 700;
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

.typing-indicator {
  display: flex;
  gap: 5px;
  padding: 8px 0;
}

.typing-indicator span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #94a3b8;
  animation: typing 1s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
  }

  30% {
    transform: translateY(-5px);
  }
}

@media (max-width: 850px) {
  .chat-layout {
    min-width: 0;
  }

  .suggestions {
    grid-template-columns: 1fr;
  }
}
</style>
