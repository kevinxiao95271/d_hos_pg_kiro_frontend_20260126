<template>
  <div class="registration-management">
    <div v-if="!registrationData" class="no-registration">
      <el-empty description="您还未报名此赛事">
        <el-button type="primary" @click="goToRegistration">
          立即报名
        </el-button>
      </el-empty>
    </div>
    
    <div v-else class="registration-info">
      <!-- 机构基本信息 -->
      <div class="info-section">
        <h3 class="section-title">机构基本信息</h3>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="机构名称">
            {{ registrationData.organizationInfo?.name }}
          </el-descriptions-item>
          <el-descriptions-item label="机构类型">
            {{ registrationData.organizationInfo?.type }}
          </el-descriptions-item>
          <el-descriptions-item label="联系地址">
            {{ registrationData.organizationInfo?.address }}
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            {{ registrationData.organizationInfo?.phone }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <!-- 项目信息 -->
      <div class="info-section">
        <h3 class="section-title">项目信息</h3>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="参赛项目名称">
            {{ registrationData.projectName }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <!-- 项目参与人员 -->
      <div class="info-section">
        <h3 class="section-title">项目参与人员</h3>
        <el-table :data="registrationData.participants" border>
          <el-table-column prop="name" label="姓名" />
          <el-table-column prop="title" label="职称" />
          <el-table-column prop="department" label="科室" />
        </el-table>
      </div>
      
      <!-- 辅导员 -->
      <div class="info-section">
        <h3 class="section-title">辅导员</h3>
        <el-table :data="registrationData.mentors" border>
          <el-table-column prop="name" label="姓名" />
          <el-table-column prop="title" label="职称" />
        </el-table>
      </div>
      
      <!-- 报名状态 -->
      <div class="info-section">
        <h3 class="section-title">报名状态</h3>
        <el-tag :type="getStatusType(registrationData.status)" size="large">
          {{ getStatusText(registrationData.status) }}
        </el-tag>
        <p class="status-desc">
          {{ getStatusDescription(registrationData.status) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getMyRegistrations } from '@/api/registration'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const router = useRouter()
const registrationData = ref(null)

const getStatusType = (status) => {
  const types = {
    'draft': 'info',
    'submitted': 'success',
    'reviewing': 'warning',
    'approved': 'success',
    'rejected': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'draft': '草稿',
    'submitted': '已提交',
    'reviewing': '审核中',
    'approved': '已通过',
    'rejected': '已拒绝'
  }
  return texts[status] || '未知状态'
}

const getStatusDescription = (status) => {
  const descriptions = {
    'draft': '报名信息尚未提交，请完善后提交',
    'submitted': '报名信息已提交，等待审核',
    'reviewing': '报名信息正在审核中，请耐心等待',
    'approved': '报名信息已通过审核，可以参加比赛',
    'rejected': '报名信息被拒绝，请联系组委会了解详情'
  }
  return descriptions[status] || ''
}

const goToRegistration = () => {
  router.push(`/participant/registration/${props.competitionId}`)
}

const fetchRegistrationData = async () => {
  try {
    console.log('获取我的报名项目...')
    const response = await getMyRegistrations()
    
    // 查找当前赛事的报名记录
    const currentRegistration = response.data?.find(reg => reg.competitionId === props.competitionId)
    
    if (currentRegistration) {
      registrationData.value = {
        organizationInfo: {
          name: currentRegistration.organizationName || '未知机构',
          type: currentRegistration.organizationType || '未知类型',
          address: currentRegistration.organizationAddress || '未知地址',
          phone: currentRegistration.organizationPhone || '未知电话'
        },
        projectName: currentRegistration.projectName || '未命名项目',
        participants: currentRegistration.participants || [],
        mentors: currentRegistration.mentors || [],
        status: currentRegistration.status || 'draft'
      }
      console.log('获取报名数据成功:', registrationData.value)
    } else {
      console.log('未找到当前赛事的报名记录')
      registrationData.value = null
    }
  } catch (error) {
    console.error('获取报名数据失败:', error)
    ElMessage.error('获取报名数据失败')
    registrationData.value = null
  }
}

onMounted(() => {
  fetchRegistrationData()
})
</script>

<style scoped>
.registration-management {
  padding: 20px;
}

.no-registration {
  text-align: center;
  padding: 60px 0;
}

.registration-info {
  max-width: 1000px;
}

.info-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1890ff;
}

.status-desc {
  margin-top: 10px;
  color: #666;
  font-size: 14px;
}
</style>