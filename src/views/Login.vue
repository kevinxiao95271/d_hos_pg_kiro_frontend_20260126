<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h2>医疗质量管理竞赛系统</h2>
        <p>请选择您的身份登录</p>
      </div>
      
      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="phone">
          <el-input
            v-model="loginForm.phone"
            placeholder="请输入手机号"
            size="large"
            prefix-icon="Phone"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
            class="login-btn"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="test-accounts">
        <h4>测试账号</h4>
        <div class="account-list">
          <div class="account-item" @click="fillTestAccount('participant')">
            <span class="role">参赛者</span>
            <span class="phone">13800138001</span>
          </div>
          <div class="account-item" @click="fillTestAccount('reviewer')">
            <span class="role">评审专家</span>
            <span class="phone">13900139001</span>
          </div>
          <div class="account-item" @click="fillTestAccount('organizer')">
            <span class="role">组委会</span>
            <span class="phone">18000180001</span>
          </div>
          <div class="account-item" @click="fillTestAccount('admin')">
            <span class="role">管理员</span>
            <span class="phone">19000190001</span>
          </div>
        </div>
        
        <div class="test-link">
          <router-link to="/api-test" style="color: #1890ff; font-size: 12px;">
            🔧 API接口测试
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({
  phone: '',
  password: ''
})

const loginRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const testAccounts = {
  participant: { phone: '13800138001', password: '123456' },
  reviewer: { phone: '13900139001', password: '123456' },
  organizer: { phone: '18000180001', password: '123456' },
  admin: { phone: '19000190001', password: '123456' }
}

const fillTestAccount = (role) => {
  const account = testAccounts[role]
  loginForm.phone = account.phone
  loginForm.password = account.password
}

const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    await loginFormRef.value.validate()
    loading.value = true
    
    console.log('登录请求数据:', loginForm)
    
    const response = await authStore.login(loginForm)
    
    console.log('登录响应:', response)
    
    // 等待一小段时间确保store更新完成
    await new Promise(resolve => setTimeout(resolve, 100))
    
    console.log('用户角色:', authStore.userRole)
    console.log('用户信息:', authStore.userInfo)
    
    ElMessage.success('登录成功')
    
    // 根据用户角色跳转到对应页面
    const roleRoutes = {
      'participant': '/participant',
      'reviewer': '/reviewer',
      'expert': '/reviewer',  // 后端返回的是 expert，映射到 reviewer 路由
      'organizer': '/organizer', 
      'admin': '/admin'
    }
    
    const targetRoute = roleRoutes[authStore.userRole] || '/participant'
    console.log('目标路由:', targetRoute)
    
    await router.push(targetRoute)
    console.log('路由跳转完成')
    
  } catch (error) {
    console.error('登录错误:', error)
    ElMessage.error(error.response?.data?.message || error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-box {
  width: 400px;
  background: white;
  border-radius: 10px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  margin-bottom: 30px;
}

.login-btn {
  width: 100%;
}

.test-accounts {
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.test-accounts h4 {
  color: #666;
  margin-bottom: 15px;
  font-size: 14px;
}

.account-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.account-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
  font-size: 12px;
}

.account-item:hover {
  background: #e6f7ff;
}

.account-item .role {
  color: #666;
  font-weight: 500;
}

.account-item .phone {
  color: #1890ff;
}

.test-link {
  text-align: center;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}
</style>