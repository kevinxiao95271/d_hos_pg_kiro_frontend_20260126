<template>
  <div class="task-list">
    <div class="page-header">
      <h2>评审任务</h2>
      <p>请及时完成分配给您的评审任务</p>
    </div>
    
    <div class="task-tabs">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane label="待确认任务" name="pending">
          <div class="task-content">
            <el-table :data="pendingTasks" border v-loading="loading">
              <el-table-column prop="projectName" label="项目名称" width="300" />
              <el-table-column prop="institutionName" label="参赛机构" width="200" />
              <el-table-column prop="participantName" label="项目负责人" width="120" />
              <el-table-column prop="assignTime" label="分配时间" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button 
                    size="small" 
                    @click="confirmTaskAction(scope.row.id)"
                    type="primary"
                  >
                    确认任务
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <el-empty v-if="!loading && pendingTasks.length === 0" description="暂无待确认任务" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已确认任务" name="confirmed">
          <div class="task-content">
            <el-table :data="confirmedTasks" border v-loading="loading">
              <el-table-column prop="projectName" label="项目名称" width="300" />
              <el-table-column prop="institutionName" label="参赛机构" width="200" />
              <el-table-column prop="participantName" label="项目负责人" width="120" />
              <el-table-column prop="assignTime" label="分配时间" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button size="small" @click="goToReview(scope.row.id)" type="primary">
                    开始评审
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <el-empty v-if="!loading && confirmedTasks.length === 0" description="暂无已确认任务" />
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已完成任务" name="completed">
          <div class="task-content">
            <el-table :data="completedTasks" border v-loading="loading">
              <el-table-column prop="projectName" label="项目名称" width="300" />
              <el-table-column prop="institutionName" label="参赛机构" width="200" />
              <el-table-column prop="participantName" label="项目负责人" width="120" />
              <el-table-column prop="assignTime" label="分配时间" width="120" />
              <el-table-column prop="completeTime" label="完成时间" width="120" />
              <el-table-column label="评分" width="100">
                <template #default="scope">
                  <el-tag v-if="scope.row.hasScore" type="success">
                    {{ scope.row.totalScore }}分
                  </el-tag>
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="scope">
                  <el-button size="small" @click="goToReview(scope.row.id)" type="info">
                    查看评审
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <el-empty v-if="!loading && completedTasks.length === 0" description="暂无已完成任务" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyReviewTasks, confirmTask } from '@/api/review'

const router = useRouter()
const activeTab = ref('pending')
const loading = ref(false)
const tasks = ref([])

const pendingTasks = computed(() => 
  tasks.value.filter(task => task.status === 'pending')
)

const confirmedTasks = computed(() => 
  tasks.value.filter(task => task.status === 'confirmed')
)

const completedTasks = computed(() => 
  tasks.value.filter(task => task.status === 'completed')
)

const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'confirmed': 'primary',
    'completed': 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待确认',
    'confirmed': '已确认',
    'completed': '已完成'
  }
  return texts[status] || '未知状态'
}

const handleTabClick = (tab) => {
  console.log('切换到tab:', tab.name)
}

const goToReview = (taskId) => {
  router.push(`/reviewer/review/${taskId}`)
}

const confirmTaskAction = async (taskId) => {
  try {
    await ElMessageBox.confirm(
      '确定要确认这个评审任务吗？确认后将可以开始评审。',
      '确认任务',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    console.log('确认任务:', taskId)
    await confirmTask(taskId)
    
    ElMessage.success('任务确认成功')
    
    // 重新获取任务列表
    await fetchTasks()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认任务失败:', error)
      ElMessage.error('确认任务失败，请重试')
    }
  }
}

const fetchTasks = async () => {
  try {
    loading.value = true
    console.log('获取评审任务列表...')
    
    const response = await getMyReviewTasks()
    console.log('评审任务响应:', response)
    
    if (response.data && Array.isArray(response.data)) {
      // 兼容处理：如果后端返回了完整信息就使用，否则使用默认值
      tasks.value = response.data.map(task => ({
        ...task,
        projectName: task.projectName || `项目 ${task.projectId}`,
        institutionName: task.institutionName || '待获取机构信息',
        participantName: task.participantName || '待获取负责人',
        assignTime: task.assignTime ? new Date(task.assignTime).toLocaleDateString() : '未知',
        completeTime: task.completeTime ? new Date(task.completeTime).toLocaleDateString() : '-',
        // 显示总分（如果已完成且有评分）
        scoreInfo: task.hasScore ? `总分: ${task.totalScore}` : ''
      }))
      
      console.log('处理后的任务列表:', tasks.value)
      
      // 检查是否有完整的项目信息
      const hasCompleteInfo = tasks.value.some(task => 
        task.projectName && task.projectName !== `项目 ${task.projectId}`
      )
      
      if (!hasCompleteInfo) {
        console.log('⚠️ 后端API尚未返回完整的项目信息，使用基础显示')
      } else {
        console.log('✅ 后端API返回了完整的项目信息')
      }
    } else {
      console.warn('任务数据格式异常:', response.data)
      tasks.value = []
    }
  } catch (error) {
    console.error('获取评审任务失败:', error)
    ElMessage.error('获取评审任务失败')
    tasks.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTasks()
})
</script>

<style scoped>
.task-list {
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

.task-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.task-content {
  padding: 20px;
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