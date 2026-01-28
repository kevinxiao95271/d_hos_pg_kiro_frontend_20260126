<template>
  <div class="competition-list">
    <div class="page-header">
      <h2>可参加的赛事</h2>
      <p>以下是您可以参加的比赛，点击报名按钮即可开始报名</p>
    </div>
    
    <div class="competition-grid">
      <div
        v-for="competition in competitions"
        :key="competition.id"
        class="competition-card"
      >
        <div class="card-header">
          <h3>{{ competition.name }}</h3>
          <el-tag :type="getStatusType(competition.status)">
            {{ getStatusText(competition.status) }}
          </el-tag>
        </div>
        
        <div class="card-content">
          <div class="info-item">
            <span class="label">报名时间：</span>
            <span>{{ formatDateRange(competition.registrationStartTime, competition.registrationEndTime) }}</span>
          </div>
          <div class="info-item">
            <span class="label">书审时间：</span>
            <span>{{ formatDateRange(competition.reviewStartTime, competition.reviewEndTime) }}</span>
          </div>
          <div class="info-item">
            <span class="label">面谈时间：</span>
            <span>{{ formatDateRange(competition.interviewStartTime, competition.interviewEndTime) }}</span>
          </div>
          <div class="info-item">
            <span class="label">决赛时间：</span>
            <span>{{ formatDateRange(competition.finalStartTime, competition.finalEndTime) }}</span>
          </div>
        </div>
        
        <div class="card-footer">
          <el-button
            v-if="competition.status === 'registration'"
            type="primary"
            @click="goToRegistration(competition.id)"
          >
            报名
          </el-button>
          <el-button
            v-else
            @click="goToDetail(competition.id)"
          >
            查看详情
          </el-button>
        </div>
      </div>
    </div>
    
    <el-empty v-if="competitions.length === 0" description="暂无可参加的赛事" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCompetitions } from '@/api/competition'
import { ElMessage } from 'element-plus'

const router = useRouter()
const competitions = ref([])
const loading = ref(false)

const getStatusType = (status) => {
  const types = {
    'registration': 'success',
    'review': 'warning', 
    'interview': 'info',
    'final': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'registration': '报名中',
    'review': '书审中',
    'interview': '面谈中', 
    'final': '决赛中'
  }
  return texts[status] || '未知状态'
}

const formatDateRange = (start, end) => {
  if (!start || !end) return '待定'
  const startDate = new Date(start).toLocaleDateString()
  const endDate = new Date(end).toLocaleDateString()
  return `${startDate} - ${endDate}`
}

const goToRegistration = (competitionId) => {
  router.push(`/participant/registration/${competitionId}`)
}

const goToDetail = (competitionId) => {
  router.push(`/participant/competition/${competitionId}`)
}

const fetchCompetitions = async () => {
  try {
    loading.value = true
    const response = await getCompetitions()
    competitions.value = response.data || []
  } catch (error) {
    ElMessage.error('获取赛事列表失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCompetitions()
})
</script>

<style scoped>
.competition-list {
  padding: 20px;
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

.competition-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.competition-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s;
}

.competition-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.card-header h3 {
  color: #333;
  margin: 0;
  font-size: 18px;
}

.card-content {
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
}

.info-item .label {
  color: #666;
  width: 80px;
  flex-shrink: 0;
}

.card-footer {
  text-align: right;
}
</style>