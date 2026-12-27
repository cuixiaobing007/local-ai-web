import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 300000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
http.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 响应拦截器
http.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API 请求失败:', error)

    const message =
      error.response?.data?.message ||
      error.message ||
      '服务器请求失败'

    return Promise.reject(new Error(message))
  },
)

export default http