
export interface Conversation {
  id: number
  title: string
  updatedAt: string
}

export interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
}

/**
 * 后端聊天请求
 */
export interface ChatRequest {
  conversationId: string | null
  systemPrompt: string
  userMessage: string
}

/**
 * 后端普通聊天响应
 */
export interface ChatResponse {
  conversationId: string | null
  content: string
  model: string
}
/**
 * SSE 流式事件
 */
export interface ChatStreamEvent {
  type: 'token' | 'done' | 'conversation' | string
  conversationId: string | null
  content: string | null
}
