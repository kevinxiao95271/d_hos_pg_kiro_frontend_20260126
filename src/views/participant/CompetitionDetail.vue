<template>
  <div class="competition-detail">
    <div class="detail-header">
      <h2>{{ competitionInfo.name }}</h2>
      
      <!-- 跑马灯进度条 -->
      <div class="progress-bar">
        <el-steps :active="currentPhase" align-center>
          <el-step title="报名">
            <template #description>
              {{ formatDateRange(competitionInfo.registrationStartTime, competitionInfo.registrationEndTime) }}
            </template>
          </el-step>
          <el-step title="书审">
            <template #description>
              {{ formatDateRange(competitionInfo.reviewStartTime, competitionInfo.reviewEndTime) }}
            </template>
          </el-step>
          <el-step title="面谈">
            <template #description>
              {{ formatDateRange(competitionInfo.interviewStartTime, competitionInfo.interviewEndTime) }}
            </template>
          </el-step>
          <el-step title="决赛">
            <template #description>
              {{ formatDateRange(competitionInfo.finalStartTime, competitionInfo.finalEndTime) }}
            </template>
          </el-step>
        </el-steps>
      </div>
    </div>
    
    <div class="detail-content">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="报名管理" name="registration">
          <RegistrationManagement :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="书审结果" name="review">
          <ReviewResults :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="面谈结果" name="interview">
          <InterviewResults :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="决赛成绩" name="final">
          <FinalResults :competition-id="competitionId" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCompetitionDetail } from '@/api/competition'
import RegistrationManagement from '@/components/participant/RegistrationManagement.vue'
import ReviewResults from '@/components/participant/ReviewResults.vue'
import InterviewResults from '@/components/participant/InterviewResults.vue'
import FinalResults from '@/components/participant/FinalResults.vue'

const route = useRoute()
const competitionId = route.params.id

const competitionInfo = ref({})
const activeTab = ref('registration')

const currentPhase = computed(() => {
  const now = new Date()
  const phases = [
    { start: competitionInfo.value.registrationStartTime, end: competitionInfo.value.registrationEndTime },
    { start: competitionInfo.value.reviewStartTime, end: competitionInfo.value.reviewEndTime },
    { start: competitionInfo.value.interviewStartTime, end: competitionInfo.value.interviewEndTime },
    { start: competitionInfo.value.finalStartTime, end: competitionInfo.value.finalEndTime }
  ]
  
  for (let i = 0; i < phases.length; i++) {
    const phase = phases[i]
    if (phase.start && phase.end) {
      const startTime = new Date(phase.start)
      const endTime = new Date(phase.end)
      if (now >= startTime && now <= endTime) {
        return i
      }
    }
  }
  
  // 如果当前时间不在任何阶段内，返回最近的已完成阶段
  for (let i = phases.length - 1; i >= 0; i--) {
    const phase = phases[i]
    if (phase.end && now > new Date(phase.end)) {
      return i + 1
    }
  }
  
  return 0
})

const formatDateRange = (start, end) => {
  if (!start || !end) return '待定'
  const startDate = new Date(start).toLocaleDateString()
  const endDate = new Date(end).toLocaleDateString()
  return `${startDate} - ${endDate}`
}

const fetchCompetitionInfo = async () => {
  try {
    const response = await getCompetitionDetail(competitionId)
    competitionInfo.value = response.data
  } catch (error) {
    ElMessage.error('获取赛事信息失败')
  }
}

onMounted(() => {
  fetchCompetitionInfo()
})
</script>

<style scoped>
.competition-detail {
  padding: 20px;
}

.detail-header {
  background: white;
  padding: 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.detail-header h2 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.progress-bar {
  max-width: 800px;
  margin: 0 auto;
}

.detail-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

:deep(.el-tabs__header) {
  margin: 0;
  background: #f5f5f5;
  border-radius: 8px 8px 0 0;
}

:deep(.el-tabs__content) {
  padding: 20px;
}
</style>