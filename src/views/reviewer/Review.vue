<template>
  <div class="review-page">
    <div class="page-header">
      <h2>项目评审</h2>
      <p>请仔细阅读项目材料并进行客观评分</p>
    </div>
    
    <div class="review-content">
      <!-- 项目信息 -->
      <div class="project-info">
        <h3>项目基本信息</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称">
            {{ projectInfo.name }}
          </el-descriptions-item>
          <el-descriptions-item label="参赛机构">
            {{ projectInfo.organization }}
          </el-descriptions-item>
          <el-descriptions-item label="项目负责人">
            {{ projectInfo.leader }}
          </el-descriptions-item>
          <el-descriptions-item label="联系方式">
            {{ projectInfo.contact }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <!-- 评分表单 -->
      <div class="scoring-form">
        <h3>评分表</h3>
        <el-form
          ref="formRef"
          :model="scoreData"
          :rules="rules"
          label-width="200px"
        >
          <el-form-item label="计划" prop="plan">
            <el-input-number
              v-model="scoreData.plan"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="问题结构与对策措施探讨" prop="problemAnalysis">
            <el-input-number
              v-model="scoreData.problemAnalysis"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="对策实施" prop="implementation">
            <el-input-number
              v-model="scoreData.implementation"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="成功表现" prop="performance">
            <el-input-number
              v-model="scoreData.performance"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="检讨" prop="review">
            <el-input-number
              v-model="scoreData.review"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="整体运作" prop="operation">
            <el-input-number
              v-model="scoreData.operation"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="资料呈现" prop="presentation">
            <el-input-number
              v-model="scoreData.presentation"
              :min="0"
              :max="100"
              placeholder="请输入分数"
            />
            <span class="score-unit">分</span>
          </el-form-item>
          
          <el-form-item label="亮点" prop="highlights">
            <el-input
              v-model="scoreData.highlights"
              type="textarea"
              :rows="4"
              placeholder="请描述项目亮点（不超过500字）"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="不足之处" prop="shortcomings">
            <el-input
              v-model="scoreData.shortcomings"
              type="textarea"
              :rows="4"
              placeholder="请描述不足之处（不超过500字）"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>
        </el-form>
        
        <div class="total-score">
          <span class="label">总分：</span>
          <span class="value">{{ totalScore }}分</span>
        </div>
      </div>
      
      <div class="form-actions">
        <el-button @click="goBack">返回</el-button>
        <el-button type="primary" @click="submitReview" :loading="submitting">
          提交评审
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getReviewDetail, submitReviewAPI, getMyReviewTasks } from '@/api/review'
import request from '@/api/request'

const route = useRoute()
const router = useRouter()

const formRef = ref()
const submitting = ref(false)

const projectInfo = ref({})

const scoreData = reactive({
  plan: null,
  problemAnalysis: null,
  implementation: null,
  performance: null,
  review: null,
  operation: null,
  presentation: null,
  highlights: '',
  shortcomings: ''
})

const rules = {
  plan: [{ required: true, message: '请输入计划分数', trigger: 'blur' }],
  problemAnalysis: [{ required: true, message: '请输入问题结构与对策措施探讨分数', trigger: 'blur' }],
  implementation: [{ required: true, message: '请输入对策实施分数', trigger: 'blur' }],
  performance: [{ required: true, message: '请输入成功表现分数', trigger: 'blur' }],
  review: [{ required: true, message: '请输入检讨分数', trigger: 'blur' }],
  operation: [{ required: true, message: '请输入整体运作分数', trigger: 'blur' }],
  presentation: [{ required: true, message: '请输入资料呈现分数', trigger: 'blur' }],
  highlights: [{ required: true, message: '请描述项目亮点', trigger: 'blur' }],
  shortcomings: [{ required: true, message: '请描述不足之处', trigger: 'blur' }]
}

const totalScore = computed(() => {
  const scores = [
    scoreData.plan,
    scoreData.problemAnalysis,
    scoreData.implementation,
    scoreData.performance,
    scoreData.review,
    scoreData.operation,
    scoreData.presentation
  ]
  
  return scores.reduce((sum, score) => sum + (score || 0), 0)
})

const goBack = () => {
  router.back()
}

const submitReview = async () => {
  try {
    await formRef.value.validate()
    
    await ElMessageBox.confirm(
      '确定要提交评审结果吗？提交后将无法修改。',
      '确认提交',
      {
        confirmButtonText: '确定提交',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    submitting.value = true
    
    // 使用正确的字段名格式
    const reviewData = {
      planScore: Number(scoreData.plan),
      problemScore: Number(scoreData.problemAnalysis),
      actionScore: Number(scoreData.implementation),
      successScore: Number(scoreData.performance),
      reviewScore: Number(scoreData.review),
      operationScore: Number(scoreData.operation),
      materialScore: Number(scoreData.presentation),
      highlights: scoreData.highlights,
      shortcomings: scoreData.shortcomings
    }
    
    console.log('提交评审数据:', reviewData)
    await submitReviewAPI(route.params.id, reviewData)
    
    ElMessage.success('评审提交成功')
    router.push('/reviewer/tasks')
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交评审失败:', error)
      ElMessage.error('提交评审失败，请重试')
    }
  } finally {
    submitting.value = false
  }
}

const fetchProjectInfo = async () => {
  try {
    console.log('获取评审任务详情:', route.params.id)
    
    // 首先获取任务详情
    const taskResponse = await getReviewDetail(route.params.id)
    console.log('任务详情响应:', taskResponse)
    
    if (taskResponse.data && taskResponse.data !== null) {
      // 如果任务已完成，显示已有的评分数据
      console.log('任务已有评分数据，加载评分信息')
      const reviewData = taskResponse.data
      
      // 填充评分数据 - 使用正确的字段名映射
      if (reviewData.planScore !== undefined) scoreData.plan = reviewData.planScore
      if (reviewData.problemScore !== undefined) scoreData.problemAnalysis = reviewData.problemScore
      if (reviewData.actionScore !== undefined) scoreData.implementation = reviewData.actionScore
      if (reviewData.successScore !== undefined) scoreData.performance = reviewData.successScore
      if (reviewData.reviewScore !== undefined) scoreData.review = reviewData.reviewScore
      if (reviewData.operationScore !== undefined) scoreData.operation = reviewData.operationScore
      if (reviewData.materialScore !== undefined) scoreData.presentation = reviewData.materialScore
      
      // 填充评语
      if (reviewData.highlights) scoreData.highlights = reviewData.highlights
      if (reviewData.shortcomings) scoreData.shortcomings = reviewData.shortcomings
      
      // 获取项目基本信息
      const projectResponse = await request.get(`/projects/${reviewData.projectId}`)
      const project = projectResponse.data
      
      // 获取机构详情
      let institutionName = '未知机构'
      if (project.institutionId) {
        try {
          const institutionResponse = await request.get(`/institutions/${project.institutionId}`)
          institutionName = institutionResponse.data.name || '未知机构'
        } catch (error) {
          console.warn('获取机构信息失败:', error)
        }
      }
      
      // 获取参赛者详情
      let participantName = '未知负责人'
      let participantPhone = '未知联系方式'
      if (project.participantId) {
        try {
          const participantResponse = await request.get(`/users/${project.participantId}`)
          participantName = participantResponse.data.name || '未知负责人'
          participantPhone = participantResponse.data.phone || '未知联系方式'
        } catch (error) {
          console.warn('获取参赛者信息失败:', error)
        }
      }
      
      // 设置项目信息
      projectInfo.value = {
        name: project.projectName || '未知项目',
        organization: institutionName,
        leader: participantName,
        contact: participantPhone
      }
    } else {
      // 如果任务详情为null，说明还没有评分，需要获取项目基本信息
      console.log('任务还未评分，获取项目基本信息')
      
      // 通过任务列表获取项目ID
      const tasksResponse = await getMyReviewTasks()
      const task = tasksResponse.data.find(t => t.id == route.params.id)
      
      if (task && task.projectId) {
        // 获取项目详情
        const projectResponse = await request.get(`/projects/${task.projectId}`)
        const project = projectResponse.data
        
        // 获取机构详情
        let institutionName = '未知机构'
        if (project.institutionId) {
          try {
            const institutionResponse = await request.get(`/institutions/${project.institutionId}`)
            institutionName = institutionResponse.data.name || '未知机构'
          } catch (error) {
            console.warn('获取机构信息失败:', error)
          }
        }
        
        // 获取参赛者详情
        let participantName = '未知负责人'
        let participantPhone = '未知联系方式'
        if (project.participantId) {
          try {
            const participantResponse = await request.get(`/users/${project.participantId}`)
            participantName = participantResponse.data.name || '未知负责人'
            participantPhone = participantResponse.data.phone || '未知联系方式'
          } catch (error) {
            console.warn('获取参赛者信息失败:', error)
          }
        }
        
        projectInfo.value = {
          name: project.projectName || '未知项目',
          organization: institutionName,
          leader: participantName,
          contact: participantPhone
        }
      } else {
        throw new Error('无法获取项目信息')
      }
    }
    
    console.log('最终项目信息:', projectInfo.value)
    console.log('最终评分数据:', scoreData)
  } catch (error) {
    console.error('获取项目信息失败:', error)
    ElMessage.error('获取项目信息失败')
    // 使用默认数据
    projectInfo.value = {
      name: '项目信息加载失败',
      organization: '未知机构',
      leader: '未知负责人',
      contact: '未知联系方式'
    }
  }
}

onMounted(() => {
  fetchProjectInfo()
})
</script>

<style scoped>
.review-page {
  padding: 20px;
  max-width: 1000px;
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

.review-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.project-info {
  padding: 30px;
  border-bottom: 1px solid #eee;
}

.project-info h3 {
  color: #333;
  margin-bottom: 20px;
}

.scoring-form {
  padding: 30px;
}

.scoring-form h3 {
  color: #333;
  margin-bottom: 20px;
}

.score-unit {
  margin-left: 10px;
  color: #666;
}

.total-score {
  text-align: center;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  margin-top: 20px;
}

.total-score .label {
  font-size: 18px;
  color: #333;
}

.total-score .value {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-left: 10px;
}

.form-actions {
  text-align: center;
  padding: 30px;
  border-top: 1px solid #eee;
}

.form-actions .el-button {
  margin: 0 10px;
}
</style>