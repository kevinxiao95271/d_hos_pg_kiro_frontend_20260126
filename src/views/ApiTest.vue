<template>
  <div class="api-test">
    <h2>API接口测试</h2>
    
    <div class="test-section">
      <h3>登录接口测试</h3>
      <el-form :model="loginData" inline>
        <el-form-item label="手机号">
          <el-input v-model="loginData.phone" placeholder="手机号" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="loginData.password" type="password" placeholder="密码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="testLogin" :loading="loginLoading">
            测试登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="result-box">
        <h4>登录接口响应:</h4>
        <pre>{{ loginResult }}</pre>
      </div>
    </div>
    
    <div class="test-section">
      <h3>赛事列表接口测试</h3>
      <el-button type="primary" @click="testCompetitions" :loading="competitionsLoading">
        测试获取赛事列表
      </el-button>
      
      <div class="result-box">
        <h4>赛事列表接口响应:</h4>
        <pre>{{ competitionsResult }}</pre>
      </div>
    </div>
    
    <div class="test-section">
      <h3>用户信息接口测试</h3>
      <el-button type="primary" @click="testUserInfo" :loading="userInfoLoading">
        测试获取用户信息
      </el-button>
      
      <div class="result-box">
        <h4>用户信息接口响应:</h4>
        <pre>{{ userInfoResult }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { login, getUserInfo } from '@/api/auth'
import { getCompetitions } from '@/api/competition'
import axios from 'axios'

const loginData = reactive({
  phone: '13800138001',
  password: '123456'
})

const loginLoading = ref(false)
const competitionsLoading = ref(false)
const userInfoLoading = ref(false)

const loginResult = ref('')
const competitionsResult = ref('')
const userInfoResult = ref('')

const testLogin = async () => {
  try {
    loginLoading.value = true
    loginResult.value = '请求中...'
    
    // 直接使用axios测试，绕过拦截器
    const response = await axios.post('/api/auth/login', loginData)
    loginResult.value = JSON.stringify(response.data, null, 2)
    
  } catch (error) {
    loginResult.value = `错误: ${error.message}\n响应数据: ${JSON.stringify(error.response?.data, null, 2)}`
  } finally {
    loginLoading.value = false
  }
}

const testCompetitions = async () => {
  try {
    competitionsLoading.value = true
    competitionsResult.value = '请求中...'
    
    const response = await axios.get('/api/competitions/available')
    competitionsResult.value = JSON.stringify(response.data, null, 2)
    
  } catch (error) {
    competitionsResult.value = `错误: ${error.message}\n响应数据: ${JSON.stringify(error.response?.data, null, 2)}`
  } finally {
    competitionsLoading.value = false
  }
}

const testUserInfo = async () => {
  try {
    userInfoLoading.value = true
    userInfoResult.value = '请求中...'
    
    const response = await axios.get('/api/auth/me')
    userInfoResult.value = JSON.stringify(response.data, null, 2)
    
  } catch (error) {
    userInfoResult.value = `错误: ${error.message}\n响应数据: ${JSON.stringify(error.response?.data, null, 2)}`
  } finally {
    userInfoLoading.value = false
  }
}
</script>

<style scoped>
.api-test {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.test-section {
  margin-bottom: 40px;
  padding: 20px;
  border: 1px solid #eee;
  border-radius: 8px;
}

.result-box {
  margin-top: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 4px;
}

.result-box pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  max-height: 400px;
  overflow-y: auto;
  font-size: 12px;
  line-height: 1.4;
}
</style>