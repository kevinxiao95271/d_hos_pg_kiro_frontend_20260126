<template>
  <div class="qualification-management">
    <div class="page-header">
      <h3>入围管理 - {{ competitionTitle }}</h3>
      <p>管理项目入围状态和发布入围结果</p>
    </div>
    
    <!-- 入围概览 -->
    <div class="overview-section">
      <el-card>
        <div class="overview-header">
          <h4>📊 入围概览</h4>
          <div class="threshold-info">
            <span class="threshold-label">入围分数线:</span>
            <span class="threshold-value">{{ qualificationThreshold }}分</span>
            <span class="threshold-desc">(百分制{{ Math.round(qualificationThreshold / 7) }}分)</span>
          </div>
        </div>
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-number">{{ stats.totalCandidates }}</div>
            <div class="stat-label">候选项目</div>
          </div>
          <div class="stat-card qualified">
            <div class="stat-number">{{ stats.qualifiedCount }}</div>
            <div class="stat-label">达标</div>
          </div>
          <div class="stat-card not-qualified">
            <div class="stat-number">{{ stats.notQualifiedCount }}</div>
            <div class="stat-label">未达标</div>
          </div>
          <div class="stat-card">
            <div class="stat-number">{{ stats.qualificationRate }}%</div>
            <div class="stat-label">达标率</div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 按分组显示候选项目 -->
    <div class="groups-section">
      <div v-for="group in groupedCandidates" :key="group.groupCode" class="group-card">
        <el-card>
          <template #header>
            <div class="group-header">
              <span class="group-title">{{ group.groupName }} ({{ group.candidates.length }}个候选)</span>
              <div class="group-stats">
                <el-tag type="success" size="small">达标: {{ group.qualifiedCount }}</el-tag>
                <el-tag type="danger" size="small">未达标: {{ group.notQualifiedCount }}</el-tag>
              </div>
            </div>
          </template>
          
          <el-table :data="group.candidates" stripe>
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-icon v-if="row.qualified" class="status-icon qualified">
                  <Check />
                </el-icon>
                <el-icon v-else class="status-icon not-qualified">
                  <Close />
                </el-icon>
              </template>
            </el-table-column>
            
            <el-table-column prop="projectNo" label="项目编号" width="120" />
            <el-table-column prop="projectName" label="项目名称" min-width="200" />
            <el-table-column prop="institutionName" label="医疗机构" width="180" />
            <el-table-column prop="participantName" label="参赛者" width="100" />
            
            <el-table-column label="平均分" width="100">
              <template #default="{ row }">
                <span :class="{ 'qualified-score': row.qualified }">
                  {{ row.averageScore?.toFixed(1) || '-' }}
                </span>
              </template>
            </el-table-column>
            
            <el-table-column label="评审进度" width="120">
              <template #default="{ row }">
                <span>{{ row.completedReviewCount || 0 }}/{{ row.totalReviewCount || 0 }}</span>
                <el-tag v-if="!row.reviewCompleted" type="warning" size="small" style="margin-left: 5px">
                  未完成
                </el-tag>
              </template>
            </el-table-column>
            
            <el-table-column label="分数范围" width="150">
              <template #default="{ row }">
                <span v-if="row.minScore && row.maxScore">
                  {{ row.minScore.toFixed(1) }} - {{ row.maxScore.toFixed(1) }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            
            <el-table-column label="达标状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.qualified ? 'success' : 'danger'">
                  {{ row.qualified ? '达标' : '未达标' }}
                </el-tag>
              </template>
            </el-table-column>
            
            <el-table-column label="操作" width="150">
              <template #default="{ row }">
                <el-button size="small" @click="viewCandidateDetail(row)">详情</el-button>
                <el-button 
                  size="small" 
                  type="text"
                  @click="adjustQualification(row)"
                  v-if="!isPublished"
                >
                  调整
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
    
    <!-- 操作按钮 -->
    <div class="action-buttons">
      <el-button 
        type="primary" 
        size="large"
        @click="publishAdvancement"
        :disabled="isPublished || stats.qualifiedCount === 0"
        :loading="publishing"
      >
        <el-icon><Upload /></el-icon>
        {{ isPublished ? '已发布入围结果' : '发布入围结果' }}
      </el-button>
      
      <el-button 
        type="success" 
        size="large"
        @click="exportQualificationList"
        :disabled="stats.qualifiedCount === 0"
      >
        <el-icon><Download /></el-icon>
        导出名单
      </el-button>
      
      <el-button 
        size="large"
        @click="refreshData"
        :loading="loading"
      >
        <el-icon><Refresh /></el-icon>
        刷新数据
      </el-button>
    </div>
    
    <!-- 项目详情对话框 -->
    <el-dialog v-model="detailDialog.visible" title="项目详情" width="800px">
      <div v-if="detailDialog.project" v-loading="detailDialog.loading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目编号">
            {{ detailDialog.project.projectNo }}
          </el-descriptions-item>
          <el-descriptions-item label="项目名称" :span="2">
            {{ detailDialog.project.projectName }}
          </el-descriptions-item>
          <el-descriptions-item label="医疗机构">
            {{ detailDialog.project.institutionName }}
          </el-descriptions-item>
          <el-descriptions-item label="项目负责人">
            {{ detailDialog.project.participantName }}
          </el-descriptions-item>
          <el-descriptions-item label="竞赛组别">
            {{ detailDialog.project.groupName }}
          </el-descriptions-item>
          <el-descriptions-item label="平均分">
            <span class="score-highlight">{{ detailDialog.project.averageScore?.toFixed(1) || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="入围状态">
            <el-tag :type="detailDialog.project.qualified ? 'success' : 'danger'">
              {{ detailDialog.project.qualified ? '达标' : '未达标' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="评审完成情况">
            {{ detailDialog.project.reviewProgress || '加载中...' }}
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 评分详情 -->
        <div v-if="detailDialog.project.scoreDetails" style="margin-top: 20px;">
          <h4>📊 评分详情</h4>
          <el-table :data="detailDialog.project.scoreDetails" border size="small">
            <el-table-column prop="reviewerName" label="评委" width="120" />
            <el-table-column prop="totalScore" label="总分" width="80" align="center">
              <template #default="scope">
                {{ scope.row.totalScore?.toFixed(1) || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="reviewTime" label="评审时间" width="150">
              <template #default="scope">
                {{ formatDate(scope.row.reviewTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button size="small" type="text" @click="viewScoreDetail(scope.row)">
                  查看详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>
    
    <!-- 评分详情对话框 -->
    <el-dialog v-model="scoreDetailDialog.visible" title="评分详情" width="800px">
      <div v-loading="scoreDetailDialog.loading">
        <!-- 基本信息 -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称" :span="2">
            <el-tag type="primary" size="large">{{ scoreDetailDialog.score.projectName }}</el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="项目编号">
            {{ scoreDetailDialog.score.projectNo }}
          </el-descriptions-item>
          
          <el-descriptions-item label="医疗机构">
            {{ scoreDetailDialog.score.institutionName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目负责人">
            {{ scoreDetailDialog.score.participantName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评委姓名">
            {{ scoreDetailDialog.score.reviewerName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评委职称">
            {{ scoreDetailDialog.score.expertTitle || '未知职称' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评分时间">
            {{ formatDate(scoreDetailDialog.score.reviewTime) }}
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 详细评分 -->
        <div style="margin-top: 20px;">
          <h4>📊 详细评分</h4>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="计划">
              <span v-if="scoreDetailDialog.score.planScore !== null" class="score-item">
                {{ scoreDetailDialog.score.planScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="问题结构与对策措施探讨">
              <span v-if="scoreDetailDialog.score.problemScore !== null" class="score-item">
                {{ scoreDetailDialog.score.problemScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="对策实施">
              <span v-if="scoreDetailDialog.score.actionScore !== null" class="score-item">
                {{ scoreDetailDialog.score.actionScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="成功表现">
              <span v-if="scoreDetailDialog.score.successScore !== null" class="score-item">
                {{ scoreDetailDialog.score.successScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="检讨">
              <span v-if="scoreDetailDialog.score.reviewScore !== null" class="score-item">
                {{ scoreDetailDialog.score.reviewScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="整体运作">
              <span v-if="scoreDetailDialog.score.operationScore !== null" class="score-item">
                {{ scoreDetailDialog.score.operationScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="资料呈现">
              <span v-if="scoreDetailDialog.score.materialScore !== null" class="score-item">
                {{ scoreDetailDialog.score.materialScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="总分" :span="2">
              <span v-if="scoreDetailDialog.score.totalScore !== null" class="total-score-large">
                {{ scoreDetailDialog.score.totalScore }} 分
              </span>
              <span v-else style="color: #999; font-size: 16px;">未评分</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <!-- 评语 -->
        <div style="margin-top: 20px;">
          <h4>📝 评语</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="亮点">
              <div style="max-height: 120px; overflow-y: auto; padding: 8px; background: #f0f9ff; border-radius: 4px;">
                {{ scoreDetailDialog.score.highlights || '暂无' }}
              </div>
            </el-descriptions-item>
            
            <el-descriptions-item label="不足之处">
              <div style="max-height: 120px; overflow-y: auto; padding: 8px; background: #fef3f2; border-radius: 4px;">
                {{ scoreDetailDialog.score.shortcomings || '暂无' }}
              </div>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="scoreDetailDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, Close, Upload, Download, Refresh } from '@element-plus/icons-vue'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const loading = ref(false)
const publishing = ref(false)
const isPublished = ref(false)
const competitionTitle = ref('2025年浙江省医疗品管竞赛')
const qualificationThreshold = ref(560) // 入围分数线
const candidates = ref([])
const groupedCandidates = ref([])

// 统计信息
const stats = computed(() => {
  const total = candidates.value.length
  const qualified = candidates.value.filter(c => c.qualified).length
  const notQualified = total - qualified
  const rate = total > 0 ? Math.round((qualified / total) * 100) : 0
  
  return {
    totalCandidates: total,
    qualifiedCount: qualified,
    notQualifiedCount: notQualified,
    qualificationRate: rate
  }
})

// 项目详情对话框
const detailDialog = reactive({
  visible: false,
  loading: false,
  project: null
})

// 评分详情对话框
const scoreDetailDialog = reactive({
  visible: false,
  loading: false,
  score: {}
})

const fetchAdvancementCandidates = async () => {
  try {
    loading.value = true
    console.log('🔍 [DEBUG] 获取入围候选项目，竞赛ID:', props.competitionId)
    
    const response = await fetch(`/api/admin/competitions/${props.competitionId}/advancement-candidates`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      if (response.status === 404) {
        ElMessage.error('入围候选项目API尚未实现，请联系后端开发人员')
        return
      }
      throw new Error(`HTTP ${response.status}`)
    }
    
    const result = await response.json()
    console.log('✅ [DEBUG] 入围候选项目API响应:', result)
    
    if (result.code === 200 && result.data) {
      const data = result.data
      
      // 更新分数线和统计信息
      qualificationThreshold.value = data.thresholdScore || 560
      
      // 处理分组候选项目
      const allCandidates = []
      const groups = []
      
      if (data.groupedCandidates) {
        Object.keys(data.groupedCandidates).forEach(groupKey => {
          const groupProjects = data.groupedCandidates[groupKey]
          const [groupType, groupCode] = groupKey.split('-')
          
          const groupInfo = {
            groupCode: groupKey,
            groupName: formatGroupName(groupType, groupCode),
            candidates: groupProjects.map(project => ({
              ...project,
              id: project.projectId,
              qualified: project.qualified,
              groupName: formatGroupName(groupType, groupCode)
            })),
            qualifiedCount: groupProjects.filter(p => p.qualified).length,
            notQualifiedCount: groupProjects.filter(p => !p.qualified).length
          }
          
          groups.push(groupInfo)
          allCandidates.push(...groupInfo.candidates)
        })
      }
      
      // 如果有allCandidates数据，使用它
      if (data.allCandidates && data.allCandidates.length > 0) {
        candidates.value = data.allCandidates.map(candidate => ({
          ...candidate,
          id: candidate.projectId,
          qualified: candidate.qualified,
          groupName: formatGroupName(candidate.groupType, candidate.groupCode)
        }))
      } else {
        candidates.value = allCandidates
      }
      
      groupedCandidates.value = groups
      
      // 更新统计信息（如果后端没有提供，从数据中计算）
      if (!stats.value.totalCandidates && data.totalCount) {
        // 后端提供了统计数据，直接使用
        console.log('📊 [DEBUG] 使用后端统计数据')
      }
      
      console.log('🔍 [DEBUG] 处理后的候选项目:', candidates.value)
      console.log('🔍 [DEBUG] 分组数据:', groupedCandidates.value)
      
      // 检查发布状态
      checkPublishStatus()
      
    } else {
      console.warn('入围候选项目数据格式异常:', result)
      ElMessage.error(result.message || '获取候选项目失败')
      candidates.value = []
      groupedCandidates.value = []
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] 获取入围候选项目失败:', error)
    ElMessage.error('获取入围候选项目失败')
    candidates.value = []
    groupedCandidates.value = []
  } finally {
    loading.value = false
  }
}

const formatGroupName = (groupType, groupCode) => {
  const typeMap = {
    'basic': '基层组',
    'comprehensive': '综合组'
  }
  return `${typeMap[groupType] || groupType}-${groupCode}`
}

const processAdvancementCandidates = (candidatesData) => {
  const processedCandidates = candidatesData.map(candidate => ({
    ...candidate,
    qualified: candidate.qualified || candidate.averageScore >= qualificationThreshold.value,
    projectName: candidate.projectName || '未知项目',
    projectNo: candidate.projectNo || candidate.projectCode || '无编号',
    institutionName: candidate.institutionName || '未知机构',
    participantName: candidate.participantName || '未知',
    groupName: candidate.groupName || candidate.groupCode || '未知组别',
    averageScore: candidate.averageScore || 0
  }))
  
  candidates.value = processedCandidates
  groupCandidates(processedCandidates)
  checkPublishStatus()
}

const generateCandidatesFromReviewTasks = async (tasks) => {
  console.log('🔄 [DEBUG] 基于评审任务生成候选项目数据')
  
  // 按项目ID分组评审任务
  const projectsMap = new Map()
  
  for (const task of tasks) {
    if (task.projectId && task.totalScore) {
      if (!projectsMap.has(task.projectId)) {
        projectsMap.set(task.projectId, {
          projectId: task.projectId,
          scores: [],
          tasks: []
        })
      }
      
      const projectData = projectsMap.get(task.projectId)
      projectData.scores.push(task.totalScore)
      projectData.tasks.push(task)
    }
  }
  
  console.log(`🔍 [DEBUG] 找到 ${projectsMap.size} 个有评分的项目`)
  
  // 获取每个项目的详细信息
  const candidatesData = await Promise.all(
    Array.from(projectsMap.entries()).map(async ([projectId, projectData]) => {
      try {
        // 获取项目详情
        const projectResponse = await fetch(`/api/admin/projects/${projectId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        
        let projectInfo = {
          projectName: `项目ID: ${projectId}`,
          projectNo: '无编号',
          institutionName: '未知机构',
          participantName: '未知',
          groupName: '未知组别',
          groupCode: 'unknown'
        }
        
        if (projectResponse.ok) {
          const projectResult = await projectResponse.json()
          if (projectResult.code === 200 && projectResult.data) {
            const project = projectResult.data
            projectInfo = {
              projectName: project.projectName || project.name || projectInfo.projectName,
              projectNo: project.projectNo || project.no || projectInfo.projectNo,
              institutionName: project.institutionName || projectInfo.institutionName,
              participantName: project.participantName || projectInfo.participantName,
              groupName: project.groupName || project.groupCode || projectInfo.groupName,
              groupCode: project.groupCode || project.groupName || projectInfo.groupCode
            }
          }
        }
        
        // 计算平均分
        const averageScore = projectData.scores.reduce((sum, score) => sum + score, 0) / projectData.scores.length
        const qualified = averageScore >= qualificationThreshold.value
        
        return {
          id: projectId,
          projectId: projectId,
          ...projectInfo,
          averageScore: averageScore,
          qualified: qualified,
          reviewCount: projectData.scores.length,
          tasks: projectData.tasks
        }
        
      } catch (error) {
        console.warn(`获取项目${projectId}详情失败:`, error)
        
        // 使用默认值
        const averageScore = projectData.scores.reduce((sum, score) => sum + score, 0) / projectData.scores.length
        return {
          id: projectId,
          projectId: projectId,
          projectName: `项目ID: ${projectId}`,
          projectNo: '无编号',
          institutionName: '未知机构',
          participantName: '未知',
          groupName: '未知组别',
          groupCode: 'unknown',
          averageScore: averageScore,
          qualified: averageScore >= qualificationThreshold.value,
          reviewCount: projectData.scores.length,
          tasks: projectData.tasks
        }
      }
    })
  )
  
  console.log('🔍 [DEBUG] 生成的候选项目数据:', candidatesData)
  
  candidates.value = candidatesData
  groupCandidates(candidatesData)
  checkPublishStatus()
}

const groupCandidates = (candidatesData) => {
  // 按组别分组
  const groups = {}
  candidatesData.forEach(candidate => {
    const groupKey = candidate.groupCode || candidate.groupName || 'unknown'
    if (!groups[groupKey]) {
      groups[groupKey] = {
        groupCode: groupKey,
        groupName: candidate.groupName || groupKey,
        candidates: [],
        qualifiedCount: 0,
        notQualifiedCount: 0
      }
    }
    groups[groupKey].candidates.push(candidate)
    if (candidate.qualified) {
      groups[groupKey].qualifiedCount++
    } else {
      groups[groupKey].notQualifiedCount++
    }
  })
  
  // 按分数排序每个组的候选项目
  Object.values(groups).forEach(group => {
    group.candidates.sort((a, b) => b.averageScore - a.averageScore)
  })
  
  groupedCandidates.value = Object.values(groups)
  console.log('🔍 [DEBUG] 分组后的候选项目:', groupedCandidates.value)
}

const checkPublishStatus = async () => {
  try {
    // 检查是否已发布入围结果
    const response = await fetch(`/api/admin/competitions/${props.competitionId}/advancement`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (response.ok) {
      const result = await response.json()
      isPublished.value = result.code === 200 && result.data && result.data.length > 0
    }
  } catch (error) {
    console.warn('检查发布状态失败:', error)
  }
}

const viewCandidateDetail = async (candidate) => {
  try {
    detailDialog.visible = true
    detailDialog.loading = true
    detailDialog.project = { ...candidate }
    
    console.log('🔍 [DEBUG] 查看候选项目详情:', candidate.projectId)
    
    // 设置基本信息
    detailDialog.project = {
      ...candidate,
      reviewProgress: candidate.reviewCompleted 
        ? `${candidate.completedReviewCount}/${candidate.totalReviewCount} 已完成`
        : `${candidate.completedReviewCount}/${candidate.totalReviewCount} 进行中`
    }
    
    // 获取详细的评分信息
    try {
      const response = await fetch(`/api/admin/review-tasks?competitionId=${props.competitionId}&projectId=${candidate.projectId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        const result = await response.json()
        if (result.code === 200 && result.data) {
          const allReviewTasks = result.data
          
          // 过滤出当前项目的评审任务
          const projectReviewTasks = allReviewTasks.filter(task => task.projectId === candidate.projectId)
          
          // 只获取已完成评审的任务
          const completedTasks = projectReviewTasks.filter(task => 
            task.status === 'completed' && task.hasScore && task.totalScore
          )
          
          console.log(`🔍 [DEBUG] 项目${candidate.projectId}的评审任务:`, projectReviewTasks.length)
          console.log(`🔍 [DEBUG] 已完成的评审任务:`, completedTasks.length)
          
          // 获取评委信息
          const scoreDetails = await Promise.all(
            completedTasks.map(async (task) => {
              try {
                const expertResponse = await fetch(`/api/users/${task.expertId}`, {
                  headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                  }
                })
                
                if (expertResponse.ok) {
                  const expertResult = await expertResponse.json()
                  if (expertResult.code === 200) {
                    return {
                      ...task,
                      reviewerName: expertResult.data.name || task.expertName || `评委${task.expertId}`,
                      reviewTime: task.completeTime || task.reviewTime
                    }
                  }
                }
                
                return {
                  ...task,
                  reviewerName: task.expertName || `评委${task.expertId}`,
                  reviewTime: task.completeTime || task.reviewTime
                }
              } catch (error) {
                return {
                  ...task,
                  reviewerName: task.expertName || `评委${task.expertId}`,
                  reviewTime: task.completeTime || task.reviewTime
                }
              }
            })
          )
          
          detailDialog.project.scoreDetails = scoreDetails
          
          // 正确显示评审进度
          const totalAssignedExperts = [...new Set(projectReviewTasks.map(task => task.expertId))].length
          const completedExperts = [...new Set(completedTasks.map(task => task.expertId))].length
          
          if (completedExperts === 0) {
            detailDialog.project.reviewProgress = '评审进行中'
          } else if (completedExperts === 1) {
            detailDialog.project.reviewProgress = '1位评委已完成评审'
          } else {
            detailDialog.project.reviewProgress = `${completedExperts}位评委已完成评审`
          }
          
          console.log(`🔍 [DEBUG] 评审进度: 分配给${totalAssignedExperts}位评委，${completedExperts}位已完成`)
        }
      }
    } catch (error) {
      console.warn('获取评分详情失败:', error)
      detailDialog.project.reviewProgress = '评审进度获取失败'
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] 查看项目详情失败:', error)
    ElMessage.error('获取项目详情失败')
  } finally {
    detailDialog.loading = false
  }
}

const viewScoreDetail = async (scoreData) => {
  try {
    scoreDetailDialog.loading = true
    scoreDetailDialog.visible = true
    
    console.log('🔍 [DEBUG] 查看评分详情:', scoreData)
    
    // 设置基本信息
    scoreDetailDialog.score = {
      id: scoreData.id,
      projectName: scoreData.projectName || detailDialog.project?.projectName || '未知项目',
      projectNo: scoreData.projectNo || detailDialog.project?.projectNo || '未知编号',
      institutionName: scoreData.institutionName || detailDialog.project?.institutionName || '未知机构',
      participantName: scoreData.participantName || detailDialog.project?.participantName || '未知',
      reviewerName: scoreData.reviewerName || scoreData.expertName || `评委${scoreData.expertId}`,
      expertTitle: scoreData.expertTitle || '未知职称',
      reviewTime: scoreData.reviewTime || scoreData.completeTime,
      
      // 评分信息 - 使用标准字段名
      totalScore: scoreData.totalScore,
      planScore: scoreData.planScore,
      problemScore: scoreData.problemScore,
      actionScore: scoreData.actionScore,
      successScore: scoreData.successScore,
      reviewScore: scoreData.reviewScore,
      operationScore: scoreData.operationScore,
      materialScore: scoreData.materialScore,
      highlights: scoreData.highlights,
      shortcomings: scoreData.shortcomings
    }
    
    console.log('✅ [DEBUG] 评分详情数据:', scoreDetailDialog.score)
    
  } catch (error) {
    console.error('❌ [DEBUG] 查看评分详情失败:', error)
    ElMessage.error('获取评分详情失败')
  } finally {
    scoreDetailDialog.loading = false
  }
}

const adjustQualification = async (candidate) => {
  try {
    const newStatus = !candidate.qualified
    const actionText = newStatus ? '设为入围' : '设为淘汰'
    
    ElMessageBox.prompt(
      `确定要${actionText}项目"${candidate.projectName}"吗？`,
      `${actionText} - 请输入调整原因`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入调整原因（申诉、分数复核等）',
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return '请填写调整原因'
          }
          return true
        }
      }
    ).then(async ({ value: reason }) => {
      try {
        // 使用GET请求调用手动调整API（根据你的示例）
        const response = await fetch(`/api/admin/competitions/${props.competitionId}/adjustment?projectId=${candidate.projectId}&isAdvanced=${newStatus}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.code === 200) {
            candidate.qualified = newStatus
            ElMessage.success(`${actionText}成功`)
            
            // 记录调整日志
            console.log('调整记录:', {
              projectId: candidate.projectId,
              projectName: candidate.projectName,
              isAdvanced: newStatus,
              reason: reason,
              timestamp: new Date().toISOString()
            })
            
            return
          }
        } else if (response.status === 404) {
          ElMessage.error('手动调整API尚未实现，请联系后端开发人员添加：GET /api/admin/competitions/{id}/adjustment')
          return
        }
        
        throw new Error('调整失败')
        
      } catch (apiError) {
        console.error('调整API调用失败:', apiError)
        ElMessage.error('调整功能暂不可用，需要后端实现调整API')
      }
    }).catch(() => {
      // 用户取消操作
    })
  } catch (error) {
    console.error('调整入围状态失败:', error)
    ElMessage.error('调整入围状态失败')
  }
}

const publishAdvancement = async () => {
  try {
    ElMessageBox.confirm(
      `确定要发布入围结果吗？发布后将自动判定入围/淘汰状态，参赛者将能看到入围结果。`,
      '确认发布入围结果',
      {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(async () => {
      publishing.value = true
      
      try {
        const response = await fetch(`/api/admin/competitions/${props.competitionId}/publish-advancement`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const result = await response.json()
          if (result.code === 200) {
            isPublished.value = true
            ElMessage.success('入围结果发布成功')
            await fetchAdvancementCandidates()
            return
          }
        } else if (response.status === 404) {
          ElMessage.error('发布入围结果API尚未实现，请联系后端开发人员添加：POST /api/admin/competitions/{id}/publish-advancement')
          return
        }
        
        throw new Error('发布失败')
        
      } catch (apiError) {
        console.error('发布API调用失败:', apiError)
        ElMessage.error('发布功能暂不可用，需要后端实现发布API')
      }
    })
  } catch (error) {
    console.error('发布入围结果失败:', error)
    ElMessage.error('发布入围结果失败')
  } finally {
    publishing.value = false
  }
}

const exportQualificationList = () => {
  // 导出入围名单
  const qualifiedCandidates = candidates.value.filter(c => c.qualified)
  
  if (qualifiedCandidates.length === 0) {
    ElMessage.warning('没有达标项目可导出')
    return
  }
  
  // 生成CSV内容
  const headers = ['排名', '项目编号', '项目名称', '医疗机构', '负责人', '竞赛组别', '平均分']
  const csvContent = [
    headers.join(','),
    ...qualifiedCandidates
      .sort((a, b) => b.averageScore - a.averageScore)
      .map((candidate, index) => [
        index + 1,
        candidate.projectNo,
        `"${candidate.projectName}"`,
        `"${candidate.institutionName}"`,
        candidate.participantName,
        candidate.groupName,
        candidate.averageScore.toFixed(1)
      ].join(','))
  ].join('\n')
  
  // 下载文件
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `入围名单_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('入围名单导出成功')
}

const refreshData = () => {
  fetchAdvancementCandidates()
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

onMounted(() => {
  fetchAdvancementCandidates()
})
</script>

<style scoped>
.qualification-management {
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

/* 概览区域 */
.overview-section {
  margin-bottom: 30px;
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.overview-header h4 {
  color: #409eff;
  margin: 0;
}

.threshold-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.threshold-label {
  color: #666;
  font-size: 14px;
}

.threshold-value {
  font-size: 18px;
  font-weight: bold;
  color: #e6a23c;
}

.threshold-desc {
  color: #999;
  font-size: 12px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  text-align: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.stat-card.qualified {
  background: #f0f9ff;
  border-color: #67c23a;
}

.stat-card.not-qualified {
  background: #fef0f0;
  border-color: #f56c6c;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-card.qualified .stat-number {
  color: #67c23a;
}

.stat-card.not-qualified .stat-number {
  color: #f56c6c;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

/* 分组区域 */
.groups-section {
  margin-bottom: 30px;
}

.group-card {
  margin-bottom: 20px;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.group-title {
  font-weight: bold;
  color: #333;
}

.group-stats {
  display: flex;
  gap: 10px;
}

/* 表格样式 */
.status-icon {
  font-size: 18px;
}

.status-icon.qualified {
  color: #67c23a;
}

.status-icon.not-qualified {
  color: #f56c6c;
}

.qualified-score {
  color: #67c23a;
  font-weight: bold;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding: 30px 0;
  border-top: 1px solid #eee;
}

/* 项目详情对话框 */
.score-highlight {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

/* 评分详情对话框样式 */
.score-item {
  font-weight: bold;
  color: #409eff;
}

.total-score-large {
  font-size: 20px;
  font-weight: bold;
  color: #e6a23c;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .candidate-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .candidate-info,
  .candidate-score,
  .candidate-actions {
    margin-right: 0;
    width: 100%;
  }
  
  .candidate-score {
    text-align: left;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
  }
}
</style>