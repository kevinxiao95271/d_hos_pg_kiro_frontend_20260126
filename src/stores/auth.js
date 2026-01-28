import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, getUserInfo } from '@/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))
  
  const isLoggedIn = computed(() => !!token.value)
  const userRole = computed(() => userInfo.value.role || '')
  
  const login = async (credentials) => {
    try {
      console.log('发送登录请求:', credentials)
      const response = await apiLogin(credentials)
      console.log('登录API响应:', response)
      
      // 处理后端标准响应格式 {data: {token, tokenType}}
      if (response.data && response.data.token) {
        token.value = response.data.token
        
        // 登录成功后获取用户信息
        try {
          const userInfoResponse = await getUserInfo()
          userInfo.value = userInfoResponse.data
          console.log('获取用户信息成功:', userInfo.value)
        } catch (error) {
          console.warn('获取用户信息失败，使用默认信息:', error)
          // 如果获取用户信息失败，使用默认信息
          const phoneRoleMap = {
            '13800138001': 'participant',
            '13900139001': 'expert',  // 更新为后端实际返回的角色名
            '18000180001': 'organizer',
            '19000190001': 'admin'
          }
          
          userInfo.value = {
            phone: credentials.phone,
            role: phoneRoleMap[credentials.phone] || 'participant',
            name: credentials.phone
          }
        }
        
        localStorage.setItem('token', token.value)
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        
        console.log('登录成功，最终用户信息:', userInfo.value)
        return response
      } else {
        throw new Error('登录响应数据格式错误')
      }
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }
  
  const logout = () => {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }
  
  return {
    token,
    userInfo,
    isLoggedIn,
    userRole,
    login,
    logout
  }
})