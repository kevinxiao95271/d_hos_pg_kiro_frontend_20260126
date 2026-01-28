<template>
  <div class="results-publication">
    <div class="page-header">
      <h3>比赛结果公布</h3>
      <p>查看和发布最终比赛结果</p>
    </div>
    
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="18">
          <div class="stats-display">
            <div class="stat-item">
              <div class="stat-value">{{ statistics.totalParticipants }}</div>
              <div class="stat-label">总参赛项目</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ statistics.finalists }}</div>
              <div class="stat-label">决赛项目</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ statistics.winners }}</div>
              <div class="stat-label">获奖项目</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" size="large" @click="publishResults" :disabled="!canPublish">
            发布最终结果
          </el-button>
        </el-col>
      </el-row>
    </div>
    
    <div class="results-table">
      <el-table :data="finalResults" border v-loading="loading">
        <el-table-column type="index" label="最终排名" width="80" />
        <el-table-column prop="projectName" label="项目名称" width="300" />
        <el-table-column prop="institutionName" label="医疗机构" width="200" />
        <el-table-column prop="participantName" label="负责人" width="100" />
        <el-table-column prop="finalScore" label="决赛得分" width="100" align="center">
          <template #default="scope">
            <span class="score-value">{{ scope.row.finalScore }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalScore" label="总分" width="100" align="center">
          <template #default="scope">
            <span class="total-score">{{ scope.row.totalScore }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="award" label="获奖情况" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.award" :type="getAwardType(scope.row.award)">
              {{ scope.row.award }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
            <el-button size="small" type="primary" @click="setAward(scope.row)">设置奖项</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div v-if="finalResults.length === 0 && !loading" style="text-align: center; padding: 40px;">
        <el-empty description="暂无最终结果数据" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const loading = ref(false)
const statistics = ref({
  totalParticipants: 0,
  finalists: 0,
  winners: 0
})

const finalResults = ref([])

const fetchFinalResults = async () => {
  try {
    loading.value = true
    console.log('获取最终结果，竞赛ID:', props.competitionId)
    
    // 由于没有专门的最终结果API，我们使用现有的入围项目API
    const response = await fetch(`/api/admin/competitions/${props.competitionId}/advancement`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (response.ok) {
      const result = await response.json()
      console.log('入围项目响应:', result)
      
      if (result.code === 200 && result.data) {
        finalResults.value = result.data.map(item => ({
          ...item,
          projectName: item.projectName || '未知项目',
          institutionName: item.institutionName || '未知机构',
          participantName: item.participantName || '未知',
          finalScore: item.finalScore || 0,
          totalScore: item.totalScore || 0,
          award: item.award || null
        }))
        
        // 更新统计数据
        statistics.value = {
          totalParticipants: finalResults.value.length,
          finalists: finalResults.value.filter(item => item.finalScore > 0).length,
          winners: finalResults.value.filter(item => item.award).length
        }
        
        console.log('处理后的最终结果:', finalResults.value)
      } else {
        console.warn('入围项目数据格式异常:', result)
        finalResults.value = []
      }
    } else {
      console.warn('获取入围项目失败，状态码:', response.status)
      ElMessage.warning('获取最终结果失败')
      finalResults.value = []
    }
    
  } catch (error) {
    console.error('获取最终结果失败:', error)
    ElMessage.error('获取最终结果失败')
    finalResults.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchFinalResults()
})

const canPublish = computed(() => true)

const getAwardType = (award) => {
  const typeMap = {
    '一等奖': 'danger',
    '二等奖': 'warning',
    '三等奖': 'success',
    '优秀奖': 'info'
  }
  return typeMap[award] || 'info'
}

const publishResults = async () => {
  try {
    const response = await fetch(`/api/admin/competitions/${props.competitionId}/publish-final-results`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({})
    })
    
    if (response.ok) {
      const result = await response.json()
      if (result.code === 200) {
        ElMessage.success('最终结果发布成功！')
        // 刷新数据
        await fetchFinalResults()
      } else {
        ElMessage.error(`发布失败: ${result.message}`)
      }
    } else {
      ElMessage.error('发布最终结果失败')
    }
  } catch (error) {
    console.error('发布结果失败:', error)
    ElMessage.error('发布最终结果失败')
  }
}

const setAward = async (project) => {
  try {
    const { value: award } = await ElMessageBox.prompt('请选择奖项', '设置奖项', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputType: 'select',
      inputOptions: [
        { value: 'first', label: '一等奖' },
        { value: 'second', label: '二等奖' },
        { value: 'third', label: '三等奖' },
        { value: 'excellence', label: '优秀奖' }
      ]
    })
    
    if (award) {
      const response = await fetch(`/api/admin/projects/${project.id}/award`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ award })
      })
      
      if (response.ok) {
        const result = await response.json()
        if (result.code === 200) {
          ElMessage.success('奖项设置成功！')
          // 刷新数据
          await fetchFinalResults()
        } else {
          ElMessage.error(`设置失败: ${result.message}`)
        }
      } else {
        ElMessage.error('设置奖项失败')
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('设置奖项失败:', error)
      ElMessage.error('设置奖项失败')
    }
  }
}

const viewDetail = (project) => {
  ElMessage.info('查看详情: ' + project.projectName)
}
</script>

<style scoped>
.results-publication {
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
  background: #f5f5f5;
  padding: 20px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.stats-display {
  display: flex;
  gap: 40px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 5px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

.results-table {
  background: white;
  border-radius: 6px;
}

.score-value {
  font-weight: bold;
  color: #409eff;
}

.total-score {
  font-weight: bold;
  color: #67c23a;
}
</style>