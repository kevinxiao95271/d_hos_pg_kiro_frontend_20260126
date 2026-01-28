<template>
  <div class="registration-page">
    <div class="page-header">
      <h2>{{ competitionInfo.name }} - 项目报名</h2>
      
      <!-- 跑马灯进度条 -->
      <div class="progress-bar">
        <el-steps :active="currentStep" align-center>
          <el-step title="报名表" />
          <el-step title="活动说明" />
          <el-step title="参赛项目摘要内容" />
          <el-step title="提交资料" />
        </el-steps>
      </div>
    </div>
    
    <div class="registration-content">
      <!-- 步骤1: 基本信息表单 -->
      <BasicInfoForm
        v-if="currentStep === 0"
        v-model="registrationData.basicInfo"
        @next="nextStep"
      />
      
      <!-- 步骤2: 活动说明表单 -->
      <ActivityDescriptionForm
        v-if="currentStep === 1"
        v-model="registrationData.activityDescription"
        @next="nextStep"
        @prev="prevStep"
      />
      
      <!-- 步骤3: 项目摘要表单 -->
      <ProjectSummaryForm
        v-if="currentStep === 2"
        v-model="registrationData.projectSummary"
        @next="nextStep"
        @prev="prevStep"
      />
      
      <!-- 步骤4: 材料提交表单 -->
      <MaterialSubmissionForm
        v-if="currentStep === 3"
        v-model="registrationData.materials"
        @submit="submitRegistration"
        @prev="prevStep"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCompetitionDetail } from '@/api/competition'
import { registerProject } from '@/api/registration'
import BasicInfoForm from '@/components/registration/BasicInfoForm.vue'
import ActivityDescriptionForm from '@/components/registration/ActivityDescriptionForm.vue'
import ProjectSummaryForm from '@/components/registration/ProjectSummaryForm.vue'
import MaterialSubmissionForm from '@/components/registration/MaterialSubmissionForm.vue'

const route = useRoute()
const router = useRouter()
const competitionId = route.params.id

const currentStep = ref(0)
const competitionInfo = ref({})

const registrationData = reactive({
  basicInfo: {},
  activityDescription: {},
  projectSummary: {},
  materials: {}
})

const nextStep = () => {
  if (currentStep.value < 3) {
    currentStep.value++
  }
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const submitRegistration = async () => {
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
    
    // 整合所有表单数据
    const submitData = {
      competitionId: competitionId,
      projectName: registrationData.basicInfo.projectName,
      participants: registrationData.basicInfo.participants,
      mentors: registrationData.basicInfo.mentors,
      
      // 活动说明数据
      activityTheme: registrationData.activityDescription.activityTheme,
      keywords: registrationData.activityDescription.keywords,
      mainType: registrationData.activityDescription.mainType,
      methods: registrationData.activityDescription.methods,
      improvementType: registrationData.activityDescription.improvementType,
      qualityTheme: registrationData.activityDescription.qualityTheme,
      averageSalary: registrationData.activityDescription.averageSalary,
      averageAge: registrationData.activityDescription.averageAge,
      
      // 项目摘要数据
      plan: registrationData.projectSummary.plan,
      problemAnalysis: registrationData.projectSummary.problemAnalysis,
      actionProcess: registrationData.projectSummary.actionProcess,
      successPerformance: registrationData.projectSummary.successPerformance,
      discussionSummary: registrationData.projectSummary.discussionSummary,
      
      // 材料文件
      materials: registrationData.materials
    }
    
    console.log('提交报名数据:', submitData)
    
    const response = await registerProject(submitData)
    
    ElMessage.success('报名提交成功！')
    
    // 跳转到赛事详情页面
    router.push(`/participant/competition/${competitionId}`)
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('报名提交失败:', error)
      ElMessage.error('报名提交失败，请重试')
    }
  }
}

const fetchCompetitionInfo = async () => {
  try {
    const response = await getCompetitionDetail(competitionId)
    competitionInfo.value = response.data
  } catch (error) {
    console.error('获取赛事信息失败:', error)
    ElMessage.error('获取赛事信息失败')
  }
}

onMounted(() => {
  fetchCompetitionInfo()
})
</script>

<style scoped>
.registration-page {
  min-height: 100vh;
  background: #f5f5f5;
}

.page-header {
  background: white;
  padding: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-header h2 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.progress-bar {
  max-width: 600px;
  margin: 0 auto;
}

.registration-content {
  max-width: 1000px;
  margin: 20px auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>