import http from './http'
import type {
  ChatRequest,
  ChatResponse,
  ChatStreamEvent,
} from '../types/chat'


/**
 * 普通聊天
 */
export async function sendChat(
  request: ChatRequest,
): Promise<ChatResponse> {
  const response = await http.post<ChatResponse>(
    '/chat',
    request,
  )

  return response.data
}

/**
 * SSE 流式聊天
 */
export async function streamChat(
  request: ChatRequest,
  onEvent: (event: ChatStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(request),
    signal,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(
      errorText || `请求失败，HTTP ${response.status}`,
    )
  }

  if (!response.body) {
    throw new Error('浏览器不支持读取流式响应')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')

  let buffer = ''

  /**
   * 解析一个完整的 SSE 事件
   */
  const dispatchEvent = (frame: string) => {
    let eventName = ''
    const dataLines: string[] = []

    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim()
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart())
      }
    }

    if (dataLines.length === 0) {
      return
    }

    const data = dataLines.join('\n')

    let event: ChatStreamEvent

    try {
      event = JSON.parse(data) as ChatStreamEvent
    } catch {
      throw new Error(`无法解析 SSE 事件数据：${data}`)
    }

    if (!event.type && eventName) {
      event.type = eventName
    }

    onEvent(event)
  }

  try {
    while (true) {
      const { value, done } = await reader.read()

      console.log('[SSE chunk]', {
        done,
        text: value ? decoder.decode(value, { stream: true }) : '',
      })


      if (done) {
        buffer += decoder.decode()
        break
      }

      buffer += decoder.decode(value, { stream: true })

      // SSE 事件以空行分隔
      const frames = buffer.split(/\r?\n\r?\n/)
      buffer = frames.pop() ?? ''

      for (const frame of frames) {
        if (frame.trim()) {
          dispatchEvent(frame)
        }
      }
    }

    // 处理流结束时尚未以空行结尾的最后一个事件
    if (buffer.trim()) {
      dispatchEvent(buffer)
    }
  } finally {
    reader.releaseLock()
  }
}