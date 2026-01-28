<template>
  <div class="interview-scores">
    <div class="page-header">
      <h3>面谈评分情况</h3>
      <p>查看面谈阶段的评分情况和统计</p>
    </div>
    
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.totalProjects }}</div>
              <div class="stats-label">面谈项目</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.completedProjects }}</div>
              <div class="stats-label">已完成面谈</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.averageScore }}</div>
              <div class="stats-label">平均分</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.completionRate }}%</div>
              <div class="stats-label">完成率</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <div class="scores-table">
      <el-table :data="interviewScores" border v-loading="loading">
        <el-table-column prop="projectName" label="项目名称" width="300" />
        <el-table-column prop="institutionName" label="医疗机构" width="200" />
        <el-table-column prop="groupCode" label="面谈分组" width="100" />
        <el-table-column prop="interviewScore" label="面谈得分" width="100" align="center">
          <template #default="scope">
            <span v-if="scope.row.interviewScore" class="score-value">
              {{ scope.row.interviewScore }}
            </span>
            <el-tag v-else type="warning" size="small">未评分</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="interviewTime" label="面谈时间" width="150">
          <template #default="scope">
            {{ scope.row.interviewTime ? new Date(scope.row.interviewTime).toLocaleDateString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'completed' ? 'success' : 'warning'">
              {{ scope.row.status === 'completed' ? '已完成' : '进行中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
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

const loading = ref(false)
const interviewScores = ref([])

const stats = ref({
  totalProjects: 0,
  completedProjects: 0,
  averageScore: '0.0',
  completionRate: 0
})

const fetchInterviewScores = async () => {
  try {
    loading.value = true
    console.log('获取面谈评分情况，竞赛ID:', props.competitionId)
    
    // 1. 获取面谈统计数据
    try {
      const statsResponse = await fetch(`/api/admin/competitions/${props.competitionId}/interview-statistics`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (statsResponse.ok) {
        const statsResult = await statsResponse.json()
        if (statsResult.code === 200 && statsResult.data) {
          stats.value = {
            totalProjects: statsResult.data.totalProjects || 0,
            completedProjects: statsResult.data.completedProjects || 0,
            averageScore: statsResult.data.averageScore || '0.0',
            completionRate: statsResult.data.completionRate || 0
          }
          console.log('面谈统计数据:', stats.value)
        }
      }
    } catch (error) {
      console.warn('获取面谈统计失败，使用默认值:', error)
    }
    
    // 2. 获取面谈评审任务数据
    const params = new URLSearchParams({
      competitionId: props.competitionId,
      reviewType: 'interview'
    })
    
    const response = await fetch(`/api/admin/review-tasks?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    const result = await response.json()
    console.log('面谈评审任务响应:', result)
    
    if (result.code === 200 && result.data) {
      interviewScores.value = result.data.map(task => ({
        ...task,
        projectName: task.projectName || '未知项目',
        institutionName: task.institutionName || '未知机构',
        participantName: task.participantName || '未知',
        reviewerName: task.reviewerName || '未知评委',
        interviewScore: task.totalScore,
        interviewTime: task.assignTime,
        status: task.status === 'completed' ? 'completed' : 'pending'
      }))
      
      console.log('处理后的面谈评分列表:', interviewScores.value)
      
      // 如果没有获取到统计API数据，从任务数据计算统计
      if (stats.value.totalProjects === 0) {
        const completed = interviewScores.value.filter(item => item.status === 'completed')
        const totalScore = completed.reduce((sum, item) => sum + (parseFloat(item.interviewScore) || 0), 0)
        
        stats.value = {
          totalProjects: interviewScores.value.length,
          completedProjects: completed.length,
          averageScore: completed.length > 0 ? (totalScore / completed.length).toFixed(1) : '0.0',
          completionRate: interviewScores.value.length > 0 ? Math.round((completed.length / interviewScores.value.length) * 100) : 0
        }
      }
    } else {
      console.warn('面谈评分数据格式异常:', result)
      interviewScores.value = []
    }
  } catch (error) {
    console.error('获取面谈评分情况失败:', error)
    ElMessage.error('获取面谈评分情况失败')
    interviewScores.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchInterviewScores()
})
</script>

<style scoped>
.interview-scores {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h3 {
  color: #333;
  margin-bottom: 5px;
}

.page-header p {
  color: #666;
  font-size: 14px;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-card {
  text-align: center;
}

.stats-item {
  padding: 10px;
}

.stats-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stats-label {
  color: #666;
  font-size: 14px;
}

.scores-table {
  background: white;
  border-radius: 6px;
}

.score-value {
  font-weight: bold;
  color: #409eff;
}
</style>