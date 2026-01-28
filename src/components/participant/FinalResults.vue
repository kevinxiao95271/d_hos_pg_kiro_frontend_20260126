<template>
  <div class="final-results">
    <div v-if="!finalData" class="no-data">
      <el-empty description="暂无决赛成绩" />
    </div>
    
    <div v-else class="final-content">
      <!-- 决赛成绩 -->
      <div class="score-section">
        <h3 class="section-title">决赛成绩</h3>
        <div class="final-score-card">
          <div class="rank-info">
            <div class="rank-label">最终排名</div>
            <div class="rank-value">第{{ finalData.rank }}名</div>
          </div>
          <div class="score-info">
            <div class="score-label">总分</div>
            <div class="score-value">{{ finalData.totalScore || 0 }}分</div>
          </div>
        </div>
      </div>
      
      <!-- 获奖情况 -->
      <div v-if="finalData.award" class="award-section">
        <h3 class="section-title">获奖情况</h3>
        <div class="award-card">
          <div class="award-icon">🏆</div>
          <div class="award-info">
            <div class="award-name">{{ finalData.award.name }}</div>
            <div class="award-desc">{{ finalData.award.description }}</div>
          </div>
        </div>
      </div>
      
      <!-- 评审意见 -->
      <div class="feedback-section">
        <div class="feedback-item">
          <h4 class="feedback-title">总体评价</h4>
          <div class="feedback-content">
            {{ finalData.overallComment || '暂无评价' }}
          </div>
        </div>
        
        <div class="feedback-item">
          <h4 class="feedback-title">改进建议</h4>
          <div class="feedback-content">
            {{ finalData.suggestions || '暂无建议' }}
          </div>
        </div>
      </div>
      
      <!-- 决赛状态 -->
      <div class="status-section">
        <h3 class="section-title">决赛状态</h3>
        <el-tag :type="getStatusType(finalData.status)" size="large">
          {{ getStatusText(finalData.status) }}
        </el-tag>
        <p class="status-time">
          决赛时间：{{ formatTime(finalData.finalTime) }}
        </p>
      </div>
      
      <!-- 证书下载 -->
      <div v-if="finalData.certificate" class="certificate-section">
        <h3 class="section-title">证书下载</h3>
        <el-button type="primary" @click="downloadCertificate">
          <el-icon><Download /></el-icon>
          下载获奖证书
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const finalData = ref(null)

const getStatusType = (status) => {
  const types = {
    'scheduled': 'info',
    'in_progress': 'warning',
    'completed': 'success',
    'awarded': 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'scheduled': '已安排',
    'in_progress': '进行中',
    'completed': '已完成',
    'awarded': '已颁奖'
  }
  return texts[status] || '未知状态'
}

const formatTime = (time) => {
  if (!time) return '暂无'
  return new Date(time).toLocaleString()
}

const downloadCertificate = () => {
  // 这里应该调用API下载证书
  ElMessage.success('证书下载中...')
}

const fetchFinalData = async () => {
  try {
    // 这里应该调用API获取决赛结果
    // const response = await getFinalResults(props.competitionId)
    // finalData.value = response.data
    
    // 模拟数据
    finalData.value = {
      rank: 2,
      totalScore: 95,
      award: {
        name: '二等奖',
        description: '在本次医疗质量管理竞赛中表现优异，荣获二等奖'
      },
      overallComment: '该项目选题具有重要的临床意义，实施方案科学合理，效果显著。团队协作良好，汇报表现出色，具有很好的推广应用价值。',
      suggestions: '建议在今后的工作中进一步扩大项目实施范围，加强长期效果跟踪，并考虑将成功经验推广到其他科室。',
      status: 'awarded',
      finalTime: '2024-01-30 14:00:00',
      certificate: {
        url: '/certificates/certificate_123.pdf',
        name: '获奖证书.pdf'
      }
    }
  } catch (error) {
    ElMessage.error('获取决赛结果失败')
  }
}

onMounted(() => {
  fetchFinalData()
})
</script>

<style scoped>
.final-results {
  padding: 20px;
}

.no-data {
  text-align: center;
  padding: 60px 0;
}

.final-content {
  max-width: 1000px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #1890ff;
}

.score-section {
  margin-bottom: 30px;
}

.final-score-card {
  display: flex;
  gap: 30px;
  justify-content: center;
  flex-wrap: wrap;
}

.rank-info, .score-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  min-width: 200px;
}

.rank-label, .score-label {
  font-size: 16px;
  margin-bottom: 10px;
  opacity: 0.9;
}

.rank-value, .score-value {
  font-size: 36px;
  font-weight: bold;
}

.award-section {
  margin-bottom: 30px;
}

.award-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 8px 20px rgba(255, 215, 0, 0.3);
}

.award-icon {
  font-size: 48px;
  margin-right: 20px;
}

.award-info {
  flex: 1;
}

.award-name {
  font-size: 24px;
  font-weight: bold;
  color: #8b4513;
  margin-bottom: 8px;
}

.award-desc {
  font-size: 16px;
  color: #8b4513;
  opacity: 0.8;
}

.feedback-section {
  margin-bottom: 30px;
}

.feedback-item {
  margin-bottom: 20px;
  background: #fafafa;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #1890ff;
}

.feedback-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.feedback-content {
  color: #666;
  line-height: 1.6;
  font-size: 14px;
}

.status-section {
  margin-bottom: 30px;
}

.status-time {
  margin-top: 10px;
  color: #666;
  font-size: 14px;
}

.certificate-section {
  margin-bottom: 30px;
  text-align: center;
}
</style>