<template>
  <div class="interview-results">
    <div v-if="!interviewData" class="no-data">
      <el-empty description="暂无面谈结果" />
    </div>
    
    <div v-else class="interview-content">
      <!-- 面谈总分 -->
      <div class="score-section">
        <h3 class="section-title">面谈成绩</h3>
        <div class="total-score-card">
          <div class="score-label">总分</div>
          <div class="score-value">{{ interviewData.totalScore || 0 }}分</div>
        </div>
      </div>
      
      <!-- 评审意见 -->
      <div class="feedback-section">
        <div class="feedback-item">
          <h4 class="feedback-title">亮点</h4>
          <div class="feedback-content">
            {{ interviewData.highlights || '暂无评价' }}
          </div>
        </div>
        
        <div class="feedback-item">
          <h4 class="feedback-title">不足之处</h4>
          <div class="feedback-content">
            {{ interviewData.shortcomings || '暂无评价' }}
          </div>
        </div>
      </div>
      
      <!-- 面谈状态 -->
      <div class="status-section">
        <h3 class="section-title">面谈状态</h3>
        <el-tag :type="getStatusType(interviewData.status)" size="large">
          {{ getStatusText(interviewData.status) }}
        </el-tag>
        <p class="status-time">
          面谈时间：{{ formatTime(interviewData.interviewTime) }}
        </p>
      </div>
      
      <!-- 面谈安排信息 -->
      <div v-if="interviewData.arrangement" class="arrangement-section">
        <h3 class="section-title">面谈安排</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="面谈时间">
            {{ formatTime(interviewData.arrangement.scheduledTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="面谈地点">
            {{ interviewData.arrangement.location }}
          </el-descriptions-item>
          <el-descriptions-item label="面谈分组">
            {{ interviewData.arrangement.group }}
          </el-descriptions-item>
          <el-descriptions-item label="联系方式">
            {{ interviewData.arrangement.contact }}
          </el-descriptions-item>
        </el-descriptions>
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

const interviewData = ref(null)

const getStatusType = (status) => {
  const types = {
    'scheduled': 'info',
    'in_progress': 'warning',
    'completed': 'success',
    'qualified': 'success',
    'unqualified': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'scheduled': '已安排',
    'in_progress': '进行中',
    'completed': '已完成',
    'qualified': '晋级决赛',
    'unqualified': '未晋级'
  }
  return texts[status] || '未知状态'
}

const formatTime = (time) => {
  if (!time) return '暂无'
  return new Date(time).toLocaleString()
}

const fetchInterviewData = async () => {
  try {
    // 这里应该调用API获取面谈结果
    // const response = await getInterviewResults(props.competitionId)
    // interviewData.value = response.data
    
    // 模拟数据
    interviewData.value = {
      totalScore: 92,
      highlights: '项目汇报思路清晰，逻辑性强，对问题的分析深入透彻。团队成员配合默契，回答问题准确到位。项目实施效果显著，具有很好的推广价值。',
      shortcomings: '在回答评委提问时，部分细节问题的阐述可以更加详细。建议在今后的工作中加强数据分析的深度和广度。',
      status: 'qualified',
      interviewTime: '2024-01-25 09:30:00',
      arrangement: {
        scheduledTime: '2024-01-25 09:30:00',
        location: '会议室A',
        group: 'A组',
        contact: '张老师 13800138000'
      }
    }
  } catch (error) {
    ElMessage.error('获取面谈结果失败')
  }
}

onMounted(() => {
  fetchInterviewData()
})
</script>

<style scoped>
.interview-results {
  padding: 20px;
}

.no-data {
  text-align: center;
  padding: 60px 0;
}

.interview-content {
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

.total-score-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  max-width: 300px;
  margin: 0 auto;
}

.total-score-card .score-label {
  font-size: 18px;
  margin-bottom: 15px;
  opacity: 0.9;
}

.total-score-card .score-value {
  font-size: 48px;
  font-weight: bold;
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

.arrangement-section {
  margin-bottom: 30px;
}
</style>