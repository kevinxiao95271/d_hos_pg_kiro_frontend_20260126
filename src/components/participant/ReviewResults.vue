<template>
  <div class="review-results">
    <div v-if="!reviewData" class="no-data">
      <el-empty description="暂无书审结果" />
    </div>
    
    <div v-else class="review-content">
      <!-- 评分详情 -->
      <div class="score-section">
        <h3 class="section-title">评分详情</h3>
        <div class="score-grid">
          <div class="score-item">
            <div class="score-label">计划</div>
            <div class="score-value">{{ reviewData.scores.plan || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">问题结构与对策措施探讨</div>
            <div class="score-value">{{ reviewData.scores.problemAnalysis || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">对策实施</div>
            <div class="score-value">{{ reviewData.scores.implementation || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">成功表现</div>
            <div class="score-value">{{ reviewData.scores.performance || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">检讨</div>
            <div class="score-value">{{ reviewData.scores.review || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">整体运作</div>
            <div class="score-value">{{ reviewData.scores.operation || 0 }}分</div>
          </div>
          <div class="score-item">
            <div class="score-label">资料呈现</div>
            <div class="score-value">{{ reviewData.scores.presentation || 0 }}分</div>
          </div>
          <div class="score-item total-score">
            <div class="score-label">总分</div>
            <div class="score-value">{{ totalScore }}分</div>
          </div>
        </div>
      </div>
      
      <!-- 评审意见 -->
      <div class="feedback-section">
        <div class="feedback-item">
          <h4 class="feedback-title">亮点</h4>
          <div class="feedback-content">
            {{ reviewData.highlights || '暂无评价' }}
          </div>
        </div>
        
        <div class="feedback-item">
          <h4 class="feedback-title">不足之处</h4>
          <div class="feedback-content">
            {{ reviewData.shortcomings || '暂无评价' }}
          </div>
        </div>
      </div>
      
      <!-- 评审状态 -->
      <div class="status-section">
        <h3 class="section-title">评审状态</h3>
        <el-tag :type="getStatusType(reviewData.status)" size="large">
          {{ getStatusText(reviewData.status) }}
        </el-tag>
        <p class="status-time">
          评审时间：{{ formatTime(reviewData.reviewTime) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const reviewData = ref(null)

const totalScore = computed(() => {
  if (!reviewData.value?.scores) return 0
  const scores = reviewData.value.scores
  return (scores.plan || 0) + 
         (scores.problemAnalysis || 0) + 
         (scores.implementation || 0) + 
         (scores.performance || 0) + 
         (scores.review || 0) + 
         (scores.operation || 0) + 
         (scores.presentation || 0)
})

const getStatusType = (status) => {
  const types = {
    'pending': 'info',
    'reviewing': 'warning',
    'completed': 'success',
    'qualified': 'success',
    'unqualified': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待评审',
    'reviewing': '评审中',
    'completed': '评审完成',
    'qualified': '入围',
    'unqualified': '未入围'
  }
  return texts[status] || '未知状态'
}

const formatTime = (time) => {
  if (!time) return '暂无'
  return new Date(time).toLocaleString()
}

const fetchReviewData = async () => {
  try {
    // 这里应该调用API获取书审结果
    // const response = await getReviewResults(props.competitionId)
    // reviewData.value = response.data
    
    // 模拟数据
    reviewData.value = {
      scores: {
        plan: 85,
        problemAnalysis: 88,
        implementation: 82,
        performance: 90,
        review: 78,
        operation: 85,
        presentation: 87
      },
      highlights: '项目选题具有很强的实用性，问题分析深入透彻，对策措施针对性强，实施过程规范有序，成效显著。资料整理规范，图表清晰，逻辑性强。',
      shortcomings: '在根本原因分析方面还可以更加深入，部分数据的统计分析可以更加详细，建议在后续工作中加强持续改进的机制建设。',
      status: 'qualified',
      reviewTime: '2024-01-20 14:30:00'
    }
  } catch (error) {
    ElMessage.error('获取书审结果失败')
  }
}

onMounted(() => {
  fetchReviewData()
})
</script>

<style scoped>
.review-results {
  padding: 20px;
}

.no-data {
  text-align: center;
  padding: 60px 0;
}

.review-content {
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

.score-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.score-item {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  border: 1px solid #e8e8e8;
}

.score-item.total-score {
  background: #e6f7ff;
  border-color: #1890ff;
}

.score-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.score-value {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
}

.total-score .score-value {
  color: #f5222d;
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
</style>