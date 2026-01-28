<template>
  <div class="admin-competition-list">
    <div class="page-header">
      <h2>赛事管理</h2>
      <p>管理所有赛事，拥有最高权限</p>
    </div>
    
    <div class="competition-table">
      <el-table :data="competitions" :loading="loading" border>
        <el-table-column prop="name" label="赛事名称" min-width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="registrationCount" label="报名数量" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="150">
          <template #default="scope">
            {{ formatTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row.id)">
              查看详情
            </el-button>
            <el-button type="danger" size="small" @click="deleteCompetition(scope.row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const competitions = ref([])
const loading = ref(false)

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

const viewDetail = (id) => {
  router.push(`/admin/competition/${id}`)
}

const deleteCompetition = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这个赛事吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 调用删除API
    ElMessage.success('删除成功')
    fetchCompetitions()
  } catch (error) {
    // 用户取消删除
  }
}

const fetchCompetitions = async () => {
  try {
    loading.value = true
    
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
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCompetitions()
})
</script>

<style scoped>
.admin-competition-list {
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

.competition-table {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>