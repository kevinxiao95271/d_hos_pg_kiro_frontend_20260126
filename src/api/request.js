import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    const authStore = useAuthStore()
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    // 先打印响应数据用于调试
    console.log('API Response:', response.data)
    
    // 检查不同的响应格式
    if (response.data && typeof response.data === 'object') {
      // 格式1: {code, message, data}
      if (response.data.hasOwnProperty('code')) {
        const { code, message, data } = response.data
        if (code === 200) {
          return { data, message }
        } else {
          ElMessage.error(message || '请求失败')
          return Promise.reject(new Error(message || '请求失败'))
        }
      }
      // 格式2: {success, data, message}
      else if (response.data.hasOwnProperty('success')) {
        const { success, data, message } = response.data
        if (success) {
          return { data, message }
        } else {
          ElMessage.error(message || '请求失败')
          return Promise.reject(new Error(message || '请求失败'))
        }
      }
      // 格式3: Spring Boot标准响应 {timestamp, status, error, path}
      else if (response.data.hasOwnProperty('timestamp') && response.data.hasOwnProperty('status')) {
        const errorMsg = response.data.message || response.data.error || '服务器错误'
        ElMessage.error(errorMsg)
        return Promise.reject(new Error(errorMsg))
      }
      // 格式4: 直接返回数据
      else {
        return { data: response.data, message: 'success' }
      }
    }
    
    // 默认处理
    return { data: response.data, message: 'success' }
  },
  error => {
    console.error('API Error:', error.response?.data || error.message)
    
    let errorMessage = '网络错误'
    
    if (error.response?.data) {
      // Spring Boot错误格式
      if (error.response.data.error) {
        errorMessage = error.response.data.message || error.response.data.error
      }
      // 其他格式
      else if (error.response.data.message) {
        errorMessage = error.response.data.message
      }
    } else if (error.message) {
      errorMessage = error.message
    }
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      const authStore = useAuthStore()
      authStore.logout()
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    } else {
      ElMessage.error(errorMessage)
    }
    
    return Promise.reject(error)
  }
)

export default request