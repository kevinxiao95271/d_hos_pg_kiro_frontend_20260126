<template>
  <div class="organizer-competition-list">
    <div class="page-header">
      <h2>赛事管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="createCompetition">
          创建赛事
        </el-button>
      </div>
    </div>
    
    <div class="competition-cards">
      <div
        v-for="competition in competitions"
        :key="competition.id"
        class="competition-card"
        @click="viewDetail(competition.id)"
      >
        <div class="card-header">
          <h3>{{ competition.name }}</h3>
          <el-tag :type="getStatusType(competition.status)">
            {{ getStatusText(competition.status) }}
          </el-tag>
        </div>
        
        <div class="card-content">
          <div class="info-item">
            <span class="label">报名数量：</span>
            <span>{{ competition.registrationCount }}个项目</span>
          </div>
          <div class="info-item">
            <span class="label">创建时间：</span>
            <span>{{ formatTime(competition.createTime) }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <el-empty v-if="competitions.length === 0" description="暂无赛事" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const competitions = ref([])

const getStatusType = (status) => {
  const types = {
    'registration': 'success',
    'review': 'warning',
    'interview': 'info',
    'final': 'danger',
    'completed': 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'registration': '报名中',
    'review': '书审中',
    'interview': '面谈中',
    'final': '决赛中',
    'completed': '已完成'
  }
  return texts[status] || '未知状态'
}

const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleDateString()
}

const createCompetition = () => {
  router.push('/organizer/competition/create')
}

const viewDetail = (id) => {
  router.push(`/organizer/competition/${id}`)
}

const fetchCompetitions = async () => {
  try {
    // 模拟数据
    competitions.value = [
      {
        id: 1,
        name: '2024年医疗质量管理竞赛',
        status: 'registration',
        registrationCount: 25,
        createTime: '2024-01-15'
      }
    ]
  } catch (error) {
    ElMessage.error('获取赛事列表失败')
  }
}

onMounted(() => {
  fetchCompetitions()
})
</script>

<style scoped>
.organizer-competition-list {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.page-header h2 {
  color: #333;
  margin: 0;
}

.competition-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.competition-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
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
  font-size: 16px;
}

.card-content {
  font-size: 14px;
}

.info-item {
  display: flex;
  margin-bottom: 8px;
}

.info-item .label {
  color: #666;
  width: 80px;
  flex-shrink: 0;
}
</style>