<template>
  <div class="project-summary-form">
    <div class="form-section">
      <h3 class="section-title">参赛项目摘要内容</h3>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="200px"
      >
        <el-form-item label="参赛活动主题" prop="theme">
          <el-input
            v-model="formData.theme"
            placeholder="请输入参赛活动主题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="1. 计划" prop="plan">
          <el-input
            v-model="formData.plan"
            type="textarea"
            :rows="4"
            placeholder="请描述项目计划"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="2. 问题结构与对策措施探讨" prop="problemAnalysis">
          <el-input
            v-model="formData.problemAnalysis"
            type="textarea"
            :rows="4"
            placeholder="请描述问题结构与对策措施探讨"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="3. 对策行动过程" prop="actionProcess">
          <el-input
            v-model="formData.actionProcess"
            type="textarea"
            :rows="4"
            placeholder="请描述对策行动过程"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="4. 成功表现" prop="successPerformance">
          <el-input
            v-model="formData.successPerformance"
            type="textarea"
            :rows="4"
            placeholder="请描述成功表现"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="5. 讨论总结" prop="discussionSummary">
          <el-input
            v-model="formData.discussionSummary"
            type="textarea"
            :rows="4"
            placeholder="请进行讨论总结"
            maxlength="1000"
            show-word-limit
          />
        </el-form-item>
      </el-form>
    </div>
    
    <div class="form-actions">
      <el-button @click="handlePrev">上一步</el-button>
      <el-button type="primary" @click="handleNext">下一步</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'next', 'prev'])

const formRef = ref()

const formData = reactive({
  theme: props.modelValue.theme || '',
  plan: props.modelValue.plan || '',
  problemAnalysis: props.modelValue.problemAnalysis || '',
  actionProcess: props.modelValue.actionProcess || '',
  successPerformance: props.modelValue.successPerformance || '',
  discussionSummary: props.modelValue.discussionSummary || ''
})

const rules = {
  theme: [
    { required: true, message: '请输入参赛活动主题', trigger: 'blur' }
  ],
  plan: [
    { required: true, message: '请描述项目计划', trigger: 'blur' }
  ],
  problemAnalysis: [
    { required: true, message: '请描述问题结构与对策措施探讨', trigger: 'blur' }
  ],
  actionProcess: [
    { required: true, message: '请描述对策行动过程', trigger: 'blur' }
  ],
  successPerformance: [
    { required: true, message: '请描述成功表现', trigger: 'blur' }
  ],
  discussionSummary: [
    { required: true, message: '请进行讨论总结', trigger: 'blur' }
  ]
}

const handlePrev = () => {
  emit('prev')
}

const handleNext = async () => {
  try {
    await formRef.value.validate()
    
    emit('update:modelValue', { ...formData })
    emit('next')
  } catch (error) {
    ElMessage.error('请完善表单信息')
  }
}
</script>

<style scoped>
.project-summary-form {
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

.form-actions {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #e8e8e8;
}

.form-actions .el-button {
  margin: 0 10px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #333;
}

:deep(.el-textarea__inner) {
  resize: vertical;
}
</style>