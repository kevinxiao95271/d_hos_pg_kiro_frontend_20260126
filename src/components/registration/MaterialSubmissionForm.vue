<template>
  <div class="material-submission-form">
    <div class="form-section">
      <h3 class="section-title">提交材料</h3>
      
      <div class="materials-table">
        <el-table :data="materialTypes" border style="width: 100%">
          <el-table-column prop="type" label="类型" width="150" />
          <el-table-column prop="fileName" label="文件名称" />
          <el-table-column label="操作" width="300">
            <template #default="scope">
              <div class="action-buttons">
                <el-upload
                  :action="uploadUrl"
                  :headers="uploadHeaders"
                  :before-upload="beforeUpload"
                  :on-success="(response) => handleUploadSuccess(response, scope.row.key)"
                  :on-error="handleUploadError"
                  :show-file-list="false"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                >
                  <el-button type="primary" size="small">
                    {{ scope.row.fileName ? '重新上传' : '上传' }}
                  </el-button>
                </el-upload>
                
                <el-button
                  v-if="scope.row.hasTemplate"
                  type="success"
                  size="small"
                  @click="downloadTemplate(scope.row.key)"
                >
                  下载模板
                </el-button>
                
                <el-button
                  v-if="scope.row.fileName"
                  type="danger"
                  size="small"
                  @click="deleteFile(scope.row.key)"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <div class="upload-tips">
        <el-alert
          title="上传说明"
          type="info"
          :closable="false"
        >
          <ul>
            <li>支持的文件格式：PDF、Word文档(.doc/.docx)、Excel表格(.xls/.xlsx)</li>
            <li>单个文件大小不超过10MB</li>
            <li>报名表和成果汇报书为必传文件</li>
            <li>佐证材料可上传多个文件</li>
          </ul>
        </el-alert>
      </div>
    </div>
    
    <div class="form-actions">
      <el-button @click="handlePrev">上一步</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">
        提交报名
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
// import { uploadFile, downloadTemplate } from '@/api/registration'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'submit', 'prev'])

const authStore = useAuthStore()
const submitting = ref(false)

const formData = reactive({
  registrationForm: props.modelValue.registrationForm || null,
  reportBook: props.modelValue.reportBook || null,
  supportingMaterials: props.modelValue.supportingMaterials || []
})

const materialTypes = ref([
  {
    key: 'registrationForm',
    type: '报名表',
    fileName: formData.registrationForm?.name || '',
    hasTemplate: true,
    required: true
  },
  {
    key: 'reportBook', 
    type: '成果汇报书',
    fileName: formData.reportBook?.name || '',
    hasTemplate: true,
    required: true
  },
  {
    key: 'supportingMaterials',
    type: '佐证材料',
    fileName: formData.supportingMaterials.length > 0 
      ? `${formData.supportingMaterials.length}个文件` 
      : '',
    hasTemplate: false,
    required: false
  }
])

const uploadUrl = '/api/upload'
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${authStore.token}`
}))

const beforeUpload = (file) => {
  const isValidType = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ].includes(file.type)
  
  if (!isValidType) {
    ElMessage.error('只能上传PDF、Word或Excel文件')
    return false
  }
  
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过10MB')
    return false
  }
  
  return true
}

const handleUploadSuccess = (response, key) => {
  if (key === 'supportingMaterials') {
    formData.supportingMaterials.push(response.data)
    materialTypes.value[2].fileName = `${formData.supportingMaterials.length}个文件`
  } else {
    formData[key] = response.data
    const materialType = materialTypes.value.find(item => item.key === key)
    if (materialType) {
      materialType.fileName = response.data.name
    }
  }
  
  ElMessage.success('文件上传成功')
  emit('update:modelValue', { ...formData })
}

const handleUploadError = (error) => {
  ElMessage.error('文件上传失败')
}

const downloadTemplate = async (key) => {
  try {
    // 模板下载API暂未实现
    console.log('模板下载API暂未实现')
    ElMessage.info('模板下载功能暂未开放')
  } catch (error) {
    ElMessage.error('模板下载失败')
  }
}

const deleteFile = async (key) => {
  try {
    await ElMessageBox.confirm('确定要删除这个文件吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    if (key === 'supportingMaterials') {
      // 这里应该显示支撑材料列表让用户选择删除哪个
      // 简化处理，清空所有支撑材料
      formData.supportingMaterials = []
      materialTypes.value[2].fileName = ''
    } else {
      formData[key] = null
      const materialType = materialTypes.value.find(item => item.key === key)
      if (materialType) {
        materialType.fileName = ''
      }
    }
    
    ElMessage.success('文件删除成功')
    emit('update:modelValue', { ...formData })
  } catch (error) {
    // 用户取消删除
  }
}

const handlePrev = () => {
  emit('prev')
}

const handleSubmit = async () => {
  // 验证必传文件
  if (!formData.registrationForm) {
    ElMessage.error('请上传报名表')
    return
  }
  
  if (!formData.reportBook) {
    ElMessage.error('请上传成果汇报书')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      '确定要提交报名吗？提交后将无法修改。',
      '确认提交',
      {
        confirmButtonText: '确定提交',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    submitting.value = true
    emit('update:modelValue', { ...formData })
    emit('submit')
  } catch (error) {
    // 用户取消提交
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.material-submission-form {
  padding: 30px;
}

.form-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #1890ff;
}

.materials-table {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.upload-tips {
  margin-top: 20px;
}

.upload-tips ul {
  margin: 10px 0 0 20px;
  color: #666;
}

.upload-tips li {
  margin-bottom: 5px;
}

.form-actions {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #e8e8e8;
}

.form-actions .el-button {
  margin: 0 10px;
}
</style>