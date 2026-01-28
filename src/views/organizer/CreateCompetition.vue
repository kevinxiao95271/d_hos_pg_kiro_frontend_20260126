<template>
  <div class="create-competition">
    <div class="page-header">
      <h2>创建赛事</h2>
      <p>填写赛事基本信息并上传相关模板</p>
    </div>
    
    <div class="form-container">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="赛事名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入赛事名称（不超过100字）"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="赛事描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入赛事描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="报名时间" prop="registrationTime">
          <el-date-picker
            v-model="formData.registrationTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="书审时间" prop="reviewTime">
          <el-date-picker
            v-model="formData.reviewTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="面谈时间" prop="interviewTime">
          <el-date-picker
            v-model="formData.interviewTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <el-form-item label="决赛时间" prop="finalTime">
          <el-date-picker
            v-model="formData.finalTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
      </el-form>
      
      <!-- 资料模板上传 -->
      <div class="template-section">
        <h3>资料模板上传</h3>
        <div class="template-upload">
          <div class="upload-item">
            <label>报名表模板：</label>
            <el-upload
              :action="uploadUrl"
              :headers="uploadHeaders"
              :before-upload="beforeUpload"
              :on-success="(response) => handleUploadSuccess(response, 'registrationTemplate')"
              :show-file-list="false"
              accept=".doc,.docx"
            >
              <el-button type="primary">
                {{ formData.registrationTemplate ? '重新上传' : '上传模板' }}
              </el-button>
            </el-upload>
            <span v-if="formData.registrationTemplate" class="file-name">
              {{ formData.registrationTemplate.name }}
            </span>
          </div>
          
          <div class="upload-item">
            <label>成果汇报书模板：</label>
            <el-upload
              :action="uploadUrl"
              :headers="uploadHeaders"
              :before-upload="beforeUpload"
              :on-success="(response) => handleUploadSuccess(response, 'reportTemplate')"
              :show-file-list="false"
              accept=".doc,.docx"
            >
              <el-button type="primary">
                {{ formData.reportTemplate ? '重新上传' : '上传模板' }}
              </el-button>
            </el-upload>
            <span v-if="formData.reportTemplate" class="file-name">
              {{ formData.reportTemplate.name }}
            </span>
          </div>
        </div>
      </div>
      
      <div class="form-actions">
        <el-button @click="goBack">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          创建赛事
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref()
const submitting = ref(false)

const formData = reactive({
  name: '',
  description: '',
  registrationTime: [],
  reviewTime: [],
  interviewTime: [],
  finalTime: [],
  registrationTemplate: null,
  reportTemplate: null
})

const rules = {
  name: [
    { required: true, message: '请输入赛事名称', trigger: 'blur' },
    { max: 100, message: '赛事名称不能超过100字', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入赛事描述', trigger: 'blur' }
  ],
  registrationTime: [
    { required: true, message: '请选择报名时间', trigger: 'change' }
  ],
  reviewTime: [
    { required: true, message: '请选择书审时间', trigger: 'change' }
  ],
  interviewTime: [
    { required: true, message: '请选择面谈时间', trigger: 'change' }
  ],
  finalTime: [
    { required: true, message: '请选择决赛时间', trigger: 'change' }
  ]
}

const uploadUrl = '/api/upload'
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${authStore.token}`
}))

const beforeUpload = (file) => {
  const isDoc = file.type === 'application/msword' || 
                file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  
  if (!isDoc) {
    ElMessage.error('只能上传Word文档')
    return false
  }
  
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  
  return true
}

const handleUploadSuccess = (response, type) => {
  formData[type] = response.data
  ElMessage.success('模板上传成功')
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    // 创建赛事API存在问题，暂时模拟
    console.log('创建赛事API存在问题，模拟创建成功')
    
    submitting.value = true
    
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    ElMessage.success('赛事创建成功（模拟）')
    router.push('/organizer/competitions')
    
  } catch (error) {
    ElMessage.error('请完善表单信息')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.create-competition {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 14px;
}

.form-container {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.template-section {
  margin: 30px 0;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.template-section h3 {
  color: #333;
  margin-bottom: 20px;
}

.template-upload {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.upload-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.upload-item label {
  width: 120px;
  color: #333;
  font-weight: 500;
}

.file-name {
  color: #1890ff;
  font-size: 14px;
}

.form-actions {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

.form-actions .el-button {
  margin: 0 10px;
}
</style>