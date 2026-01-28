<template>
  <div class="task-table">
    <el-table :data="tasks" :loading="loading" border>
      <el-table-column prop="projectName" label="项目名称" min-width="200" />
      <el-table-column prop="competitionName" label="赛事名称" min-width="150" />
      <el-table-column prop="organization" label="参赛机构" min-width="120" />
      <el-table-column prop="assignTime" label="分配时间" width="150">
        <template #default="scope">
          {{ formatTime(scope.row.assignTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="deadline" label="截止时间" width="150">
        <template #default="scope">
          <span :class="{ 'text-danger': isOverdue(scope.row.deadline) }">
            {{ formatTime(scope.row.deadline) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        v-if="tasks.some(task => task.reviewTime)"
        prop="reviewTime"
        label="评审时间"
        width="150"
      >
        <template #default="scope">
          {{ scope.row.reviewTime ? formatTime(scope.row.reviewTime) : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="scope">
          <div class="action-buttons">
            <el-button
              v-if="scope.row.status === 'pending'"
              type="primary"
              size="small"
              @click="$emit('confirm', scope.row.id)"
            >
              确认接受
            </el-button>
            
            <el-button
              v-if="scope.row.status === 'confirmed'"
              type="success"
              size="small"
              @click="$emit('review', scope.row.id)"
            >
              开始评审
            </el-button>
            
            <el-button
              size="small"
              @click="$emit('view', scope.row.id)"
            >
              查看详情
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    
    <el-empty v-if="tasks.length === 0 && !loading" description="暂无任务" />
  </div>
</template>

<script setup>
const props = defineProps({
  tasks: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['confirm', 'review', 'view'])

const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleString()
}

const isOverdue = (deadline) => {
  if (!deadline) return false
  return new Date(deadline) < new Date()
}

const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'confirmed': 'info',
    'reviewing': 'primary',
    'completed': 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending': '待确认',
    'confirmed': '已确认',
    'reviewing': '评审中',
    'completed': '已完成'
  }
  return texts[status] || '未知'
}
</script>

<style scoped>
.task-table {
  min-height: 400px;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.text-danger {
  color: #f56c6c;
  font-weight: bold;
}
</style>