<template>
  <div class="review-scores">
    <div class="page-header">
      <h3>审查评分情况</h3>
      <p>查看所有项目的评审评分情况和统计</p>
    </div>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item label="项目名称">
          <el-input 
            v-model="filterForm.projectName" 
            placeholder="请输入项目名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input 
            v-model="filterForm.institutionName" 
            placeholder="请输入机构名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="评分状态">
          <el-select v-model="filterForm.scoreStatus" placeholder="请选择状态" clearable>
            <el-option label="未评分" value="unscored" />
            <el-option label="已评分" value="scored" />
            <el-option label="评分中" value="scoring" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchReviewScores">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="exportScores">导出评分</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 统计信息 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.totalProjects }}</div>
              <div class="stats-label">总项目数</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.scoredProjects }}</div>
              <div class="stats-label">已评分项目</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.averageScore.toFixed(1) }}</div>
              <div class="stats-label">平均分</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-item">
              <div class="stats-value">{{ stats.completionRate }}%</div>
              <div class="stats-label">评分完成率</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 评分列表 -->
    <div class="scores-table">
      <el-table :data="reviewScores" border v-loading="loading">
        <el-table-column prop="projectName" label="项目名称" width="300" />
        <el-table-column prop="projectNo" label="项目编号" width="120" />
        <el-table-column prop="institutionName" label="医疗机构" width="200" />
        <el-table-column prop="participantName" label="负责人" width="100" />
        <el-table-column prop="reviewerName" label="评委" width="100" />
        <el-table-column prop="totalScore" label="总分" width="80" align="center">
          <template #default="scope">
            <span v-if="scope.row.totalScore" class="score-value">
              {{ scope.row.totalScore.toFixed(1) }}
            </span>
            <el-tag v-else type="warning" size="small">未评分</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scoreStatus" label="评分状态" width="100">
          <template #default="scope">
            <el-tag :type="getScoreStatusType(scope.row.scoreStatus)">
              {{ getScoreStatusText(scope.row.scoreStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scoreTime" label="评分时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.scoreTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" @click="viewScoreDetail(scope.row)">详情</el-button>
            <el-button 
              size="small" 
              type="primary" 
              @click="viewScoreBreakdown(scope.row)"
              v-if="scope.row.totalScore"
            >
              评分明细
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchReviewScores"
          @current-change="fetchReviewScores"
        />
      </div>
    </div>
    
    <!-- 评分明细对话框 -->
    <el-dialog v-model="scoreDialog.visible" title="评分明细" width="600px">
      <div v-if="scoreDialog.data" class="score-breakdown">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称" :span="2">
            {{ scoreDialog.data.projectName }}
          </el-descriptions-item>
          <el-descriptions-item label="评委">
            {{ scoreDialog.data.reviewerName }}
          </el-descriptions-item>
          <el-descriptions-item label="评分时间">
            {{ formatDate(scoreDialog.data.scoreTime) }}
          </el-descriptions-item>
          <el-descriptions-item label="计划">
            {{ scoreDialog.data.planScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="问题结构与对策措施探讨">
            {{ scoreDialog.data.problemScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="对策实施">
            {{ scoreDialog.data.actionScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="成功表现">
            {{ scoreDialog.data.successScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="检讨">
            {{ scoreDialog.data.reviewScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="整体运作">
            {{ scoreDialog.data.operationScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="资料呈现">
            {{ scoreDialog.data.materialScore || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="总分">
            <span class="total-score">{{ scoreDialog.data.totalScore || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="亮点" :span="2">
            {{ scoreDialog.data.highlights || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="不足之处" :span="2">
            {{ scoreDialog.data.shortcomings || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="scoreDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>
    
    <!-- 评分详情对话框 -->
    <el-dialog v-model="scoreDetailDialog.visible" title="评分详情" width="800px">
      <div v-loading="scoreDetailDialog.loading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称" :span="2">
            <el-tag type="primary" size="large">{{ scoreDetailDialog.score.projectName }}</el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="项目编号">
            {{ scoreDetailDialog.score.projectNo }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目ID">
            {{ scoreDetailDialog.score.projectId }}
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
            {{ scoreDetailDialog.score.reviewerTitle }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评分状态">
            <el-tag :type="getScoreStatusType(scoreDetailDialog.score.scoreStatus)">
              {{ getScoreStatusText(scoreDetailDialog.score.scoreStatus) }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="评分时间">
            {{ formatDate(scoreDetailDialog.score.scoreTime) }}
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 详细评分 -->
        <div style="margin-top: 20px;">
          <h4 style="color: #409eff; margin-bottom: 16px;">📊 详细评分</h4>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="计划">
              <span v-if="scoreDetailDialog.score.planScore !== null" class="score-item">
                {{ scoreDetailDialog.score.planScore }} 分
              </span>
              <span v-else style="color: #999;">未评分</span>
            </el-descriptions-item>
            
            <el-descriptions-item label="问题分析">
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
        
        <!-- 评审意见 -->
        <div style="margin-top: 20px;">
          <h4 style="color: #409eff; margin-bottom: 16px;">💬 评审意见</h4>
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
            
            <el-descriptions-item label="综合评语">
              <div style="max-height: 150px; overflow-y: auto; padding: 8px; background: #f5f5f5; border-radius: 4px;">
                {{ scoreDetailDialog.score.comments || '暂无评语' }}
              </div>
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="scoreDetailDialog.visible = false">关闭</el-button>
        <el-button type="primary" @click="viewScoreBreakdown(scoreDetailDialog.score)">
          评分明细
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const loading = ref(false)
const reviewScores = ref([])

const filterForm = reactive({
  projectName: '',
  institutionName: '',
  scoreStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const scoreDialog = reactive({
  visible: false,
  data: null
})

// 统计信息
const stats = computed(() => {
  const total = reviewScores.value.length
  const scored = reviewScores.value.filter(item => item.totalScore).length
  const totalScoreSum = reviewScores.value
    .filter(item => item.totalScore)
    .reduce((sum, item) => sum + item.totalScore, 0)
  const averageScore = scored > 0 ? totalScoreSum / scored : 0
  const completionRate = total > 0 ? Math.round((scored / total) * 100) : 0
  
  return {
    totalProjects: total,
    scoredProjects: scored,
    averageScore,
    completionRate
  }
})

const fetchReviewScores = async () => {
  try {
    loading.value = true
    console.log('🔍 [DEBUG] 获取评分情况，竞赛ID:', props.competitionId)
    console.log('🔍 [DEBUG] 当前时间:', new Date().toLocaleTimeString())
    
    const params = new URLSearchParams({
      competitionId: props.competitionId,
      status: 'completed', // 只获取已完成的评审任务
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    })
    
    // 直接调用API而不是通过admin.js包装
    const response = await fetch(`/api/admin/review-tasks?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    const result = await response.json()
    console.log('🔍 [DEBUG] 评审任务响应:', result)
    
    if (result.code === 200 && result.data) {
      console.log('🔍 [DEBUG] 开始处理', result.data.length, '个已完成任务')
      
      // 处理每个任务，获取项目和评委详细信息
      const tasksWithDetails = await Promise.all(
        result.data.map(async (task, index) => {
          console.log(`🔍 [DEBUG] 处理任务 ${index + 1}:`, task.id, '项目ID:', task.projectId, '专家ID:', task.expertId)
          const taskWithDetails = { ...task }
          
          // 获取项目信息
          try {
            if (task.projectId) {
              const projectResponse = await fetch(`/api/admin/projects/${task.projectId}`, {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              })
              
              if (projectResponse.ok) {
                const projectResult = await projectResponse.json()
                if (projectResult.code === 200 && projectResult.data) {
                  const project = projectResult.data
                  taskWithDetails.projectName = project.projectName || project.name || `项目ID: ${task.projectId}`
                  taskWithDetails.projectNo = project.projectNo || project.no || '无编号'
                  taskWithDetails.institutionName = project.institutionName || '未知机构'
                  taskWithDetails.participantName = project.participantName || '未知'
                  
                  console.log(`🔍 [DEBUG] 项目${task.projectId}信息:`, project.projectName || project.name)
                }
              }
            }
          } catch (error) {
            console.warn(`获取项目${task.projectId}信息失败:`, error)
          }
          
          // 获取评委信息
          try {
            if (task.expertId) {
              const expertResponse = await fetch(`/api/users/${task.expertId}`, {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              })
              
              if (expertResponse.ok) {
                const expertResult = await expertResponse.json()
                if (expertResult.code === 200 && expertResult.data) {
                  taskWithDetails.reviewerName = expertResult.data.name || `评委ID: ${task.expertId}`
                  taskWithDetails.reviewerTitle = expertResult.data.title || '未知职称'
                  console.log(`🔍 [DEBUG] 专家${task.expertId}信息:`, expertResult.data.name, expertResult.data.title)
                }
              }
            }
          } catch (error) {
            console.warn(`获取评委${task.expertId}信息失败:`, error)
          }
          
          // 设置默认值
          if (!taskWithDetails.projectName) {
            taskWithDetails.projectName = `项目ID: ${task.projectId}`
          }
          if (!taskWithDetails.projectNo) {
            taskWithDetails.projectNo = '无编号'
          }
          if (!taskWithDetails.institutionName) {
            taskWithDetails.institutionName = '未知机构'
          }
          if (!taskWithDetails.participantName) {
            taskWithDetails.participantName = '未知'
          }
          if (!taskWithDetails.reviewerName) {
            taskWithDetails.reviewerName = `评委ID: ${task.expertId}`
          }
          
          // 设置评分状态和时间
          taskWithDetails.scoreStatus = task.totalScore ? 'scored' : 'unscored'
          taskWithDetails.scoreTime = task.completeTime
          
          return taskWithDetails
        })
      )
      
      reviewScores.value = tasksWithDetails
      
      console.log('🔍 [DEBUG] 最终评分列表长度:', tasksWithDetails.length)
      console.log('🔍 [DEBUG] 第一个任务详情:', tasksWithDetails[0])
      
      // 如果有分页信息
      if (result.total !== undefined) {
        pagination.total = result.total
      } else {
        pagination.total = result.data.length
      }
      
      console.log('🔍 [DEBUG] 处理后的评分列表:', reviewScores.value)
    } else {
      console.warn('评分数据格式异常:', result)
      reviewScores.value = []
    }
  } catch (error) {
    console.error('❌ [DEBUG] 获取评分情况失败:', error)
    ElMessage.error('获取评分情况失败')
    reviewScores.value = []
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  Object.keys(filterForm).forEach(key => {
    filterForm[key] = ''
  })
  pagination.page = 1
  fetchReviewScores()
}

const getScoreStatusType = (status) => {
  const statusMap = {
    unscored: 'warning',
    scoring: 'primary',
    scored: 'success'
  }
  return statusMap[status] || 'info'
}

const getScoreStatusText = (status) => {
  const statusMap = {
    unscored: '未评分',
    scoring: '评分中',
    scored: '已评分'
  }
  return statusMap[status] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

const scoreDetailDialog = reactive({
  visible: false,
  loading: false,
  score: {
    id: null,
    projectName: '',
    projectNo: '',
    projectId: null,
    institutionName: '',
    participantName: '',
    reviewerName: '',
    reviewerTitle: '',
    expertId: null,
    totalScore: null,
    scoreStatus: '',
    scoreTime: '',
    planScore: null,
    problemScore: null,
    actionScore: null,
    successScore: null,
    reviewScore: null,
    operationScore: null,
    materialScore: null,
    highlights: '',
    shortcomings: '',
    comments: ''
  }
})

const viewScoreDetail = async (score) => {
  try {
    scoreDetailDialog.loading = true
    scoreDetailDialog.visible = true
    
    console.log('🔍 [DEBUG] 查看评分详情:', score.id)
    
    // 设置基本信息，并使用标准字段名获取评分信息
    scoreDetailDialog.score = {
      id: score.id,
      projectName: score.projectName || '未知项目',
      projectNo: score.projectNo || '无编号',
      projectId: score.projectId,
      institutionName: score.institutionName || '未知机构',
      participantName: score.participantName || '未知',
      reviewerName: score.reviewerName || '未知评委',
      reviewerTitle: score.reviewerTitle || '未知职称',
      expertId: score.expertId,
      totalScore: score.totalScore || null,
      scoreStatus: score.scoreStatus || 'unscored',
      scoreTime: score.scoreTime || '',
      
      // 使用标准字段名获取详细评分（必填字段 7个）
      planScore: score.planScore || null,           // 计划得分
      problemScore: score.problemScore || null,     // 问题分析得分
      actionScore: score.actionScore || null,       // 对策实施得分
      successScore: score.successScore || null,     // 成功表现得分
      reviewScore: score.reviewScore || null,       // 检讨得分
      operationScore: score.operationScore || null, // 整体运作得分
      materialScore: score.materialScore || null,   // 资料呈现得分
      
      // 可选字段 (2个)
      highlights: score.highlights || '',           // 亮点评价
      shortcomings: score.shortcomings || '',       // 不足之处
      
      // 保留评审意见字段（用于兼容）
      comments: score.comments || score.reviewComments || ''
    }
    
    console.log('🔍 [DEBUG] 初始评分数据（来自列表，使用标准字段）:', {
      totalScore: scoreDetailDialog.score.totalScore,
      planScore: scoreDetailDialog.score.planScore,
      problemScore: scoreDetailDialog.score.problemScore,
      actionScore: scoreDetailDialog.score.actionScore,
      successScore: scoreDetailDialog.score.successScore,
      reviewScore: scoreDetailDialog.score.reviewScore,
      operationScore: scoreDetailDialog.score.operationScore,
      materialScore: scoreDetailDialog.score.materialScore,
      highlights: scoreDetailDialog.score.highlights ? '有' : '无',
      shortcomings: scoreDetailDialog.score.shortcomings ? '有' : '无'
    })
    
    // 获取详细的评分信息
    try {
      const detailResponse = await fetch(`/api/admin/review-tasks/${score.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (detailResponse.ok) {
        const detailResult = await detailResponse.json()
        if (detailResult.code === 200 && detailResult.data) {
          const detail = detailResult.data
          
          console.log('🔍 [DEBUG] 原始详情数据:', detail)
          console.log('🔍 [DEBUG] 详情数据所有字段:', Object.keys(detail))
          
          // 根据后端标准字段定义更新评分信息
          // 必填字段 (7个): planScore, problemScore, actionScore, successScore, reviewScore, operationScore, materialScore
          // 可选字段 (2个): highlights, shortcomings  
          // 自动计算字段 (1个): totalScore
          
          const standardFields = [
            'planScore',      // 计划得分
            'problemScore',   // 问题分析得分  
            'actionScore',    // 对策实施得分
            'successScore',   // 成功表现得分
            'reviewScore',    // 检讨得分
            'operationScore', // 整体运作得分
            'materialScore',  // 资料呈现得分
            'highlights',     // 亮点评价
            'shortcomings',   // 不足之处
            'totalScore'      // 总分 (后端自动计算)
          ]
          
          // 直接使用标准字段名，同时保持向后兼容
          standardFields.forEach(field => {
            if (detail[field] !== undefined && detail[field] !== null) {
              scoreDetailDialog.score[field] = detail[field]
              console.log(`✅ [DEBUG] ${field} 标准字段映射: ${field} = ${detail[field]}`)
            } else {
              console.log(`⚠️ [DEBUG] ${field} 标准字段未找到数据: ${detail[field]}`)
              
              // 向后兼容：尝试其他可能的字段名
              const compatibilityMapping = {
                planScore: ['plan_score', 'plan', '计划', '计划分数', 'score1', 'item1', 'planningScore', 'planning'],
                problemScore: ['problem_score', 'problem', '问题分析', '问题结构', '问题分析得分', 'score2', 'item2', 'problemAnalysisScore', 'analysis'],
                actionScore: ['action_score', 'action', '对策实施', '对策实施得分', 'score3', 'item3', 'implementationScore', 'implementation'],
                successScore: ['success_score', 'success', '成功表现', '成功表现得分', 'score4', 'item4', 'achievementScore', 'achievement'],
                reviewScore: ['review_score', 'reviewItem', '检讨', '检讨得分', 'score5', 'item5', 'reflectionScore', 'reflection'],
                operationScore: ['operation_score', 'operation', '整体运作', '整体运作得分', 'score6', 'item6', 'overallScore', 'overall'],
                materialScore: ['material_score', 'material', '资料呈现', '资料呈现得分', 'score7', 'item7', 'presentationScore', 'presentation'],
                highlights: ['亮点', '优点', '亮点评价', 'highlight', 'strengths', 'positives'],
                shortcomings: ['不足之处', '缺点', '不足', 'shortcoming', 'weaknesses', 'negatives'],
                totalScore: ['total_score', 'total', '总分', 'totalScores', 'finalScore', 'overallScore']
              }
              
              const alternativeFields = compatibilityMapping[field] || []
              let foundValue = null
              let foundField = null
              
              for (const altField of alternativeFields) {
                if (detail[altField] !== undefined && detail[altField] !== null) {
                  foundValue = detail[altField]
                  foundField = altField
                  break
                }
              }
              
              if (foundValue !== null) {
                scoreDetailDialog.score[field] = foundValue
                console.log(`✅ [DEBUG] ${field} 兼容字段映射: ${foundField} = ${foundValue}`)
              } else {
                console.log(`❌ [DEBUG] ${field} 所有字段都未找到数据，尝试的字段: ${[field, ...alternativeFields].join(', ')}`)
                
                // 额外调试：显示所有包含相关关键词的字段
                const relatedFields = Object.keys(detail).filter(key => {
                  const lowerKey = key.toLowerCase()
                  const fieldLower = field.toLowerCase()
                  return lowerKey.includes('score') || 
                         lowerKey.includes('分') ||
                         (fieldLower.includes('plan') && lowerKey.includes('plan')) ||
                         (fieldLower.includes('problem') && lowerKey.includes('problem')) ||
                         (fieldLower.includes('action') && lowerKey.includes('action')) ||
                         (fieldLower.includes('success') && lowerKey.includes('success')) ||
                         (fieldLower.includes('review') && lowerKey.includes('review')) ||
                         (fieldLower.includes('operation') && lowerKey.includes('operation')) ||
                         (fieldLower.includes('material') && lowerKey.includes('material'))
                })
                
                if (relatedFields.length > 0) {
                  console.log(`🔍 [DEBUG] ${field} 相关字段: ${relatedFields.map(f => `${f}=${detail[f]}`).join(', ')}`)
                }
              }
            }
          })
          
          console.log('✅ [DEBUG] 最终评分数据:', {
            planScore: scoreDetailDialog.score.planScore,
            problemScore: scoreDetailDialog.score.problemScore,
            actionScore: scoreDetailDialog.score.actionScore,
            successScore: scoreDetailDialog.score.successScore,
            reviewScore: scoreDetailDialog.score.reviewScore,
            operationScore: scoreDetailDialog.score.operationScore,
            materialScore: scoreDetailDialog.score.materialScore,
            totalScore: scoreDetailDialog.score.totalScore,
            highlights: scoreDetailDialog.score.highlights ? '有' : '无',
            shortcomings: scoreDetailDialog.score.shortcomings ? '有' : '无'
          })
          
          console.log('✅ [DEBUG] 评分详情获取成功:', detail)
        }
      } else {
        console.warn('⚠️ [DEBUG] 获取评分详情失败:', detailResponse.status)
      }
    } catch (detailError) {
      console.warn('⚠️ [DEBUG] 获取评分详情异常:', detailError)
    }
    
    // 如果项目名称还是显示为"项目ID: xxx"格式，尝试重新获取项目信息
    if (scoreDetailDialog.score.projectName.startsWith('项目ID:') && score.projectId) {
      try {
        console.log('🔍 [DEBUG] 重新获取项目信息:', score.projectId)
        const projectResponse = await fetch(`/api/admin/projects/${score.projectId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        
        if (projectResponse.ok) {
          const projectResult = await projectResponse.json()
          if (projectResult.code === 200 && projectResult.data) {
            const project = projectResult.data
            scoreDetailDialog.score.projectName = project.projectName || project.name || scoreDetailDialog.score.projectName
            scoreDetailDialog.score.projectNo = project.projectNo || project.no || scoreDetailDialog.score.projectNo
            console.log('✅ [DEBUG] 获取到项目信息:', project.projectName || project.name)
          }
        }
      } catch (projectError) {
        console.warn('⚠️ [DEBUG] 重新获取项目信息失败:', projectError)
      }
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] 查看评分详情失败:', error)
    ElMessage.error('获取评分详情失败')
  } finally {
    scoreDetailDialog.loading = false
  }
}

const viewScoreBreakdown = (score) => {
  scoreDialog.data = score
  scoreDialog.visible = true
}

const exportScores = () => {
  ElMessage.info('导出评分功能待实现')
  // TODO: 实现评分导出功能
}

onMounted(() => {
  fetchReviewScores()
})
</script>

<style scoped>
.review-scores {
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

.filter-section {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 6px;
  margin-bottom: 20px;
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

.pagination {
  margin-top: 20px;
  text-align: right;
}

.score-breakdown {
  padding: 10px;
}

.total-score {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.score-item {
  font-weight: bold;
  color: #67c23a;
}

.total-score-large {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
  background: #e1f3d8;
  padding: 4px 8px;
  border-radius: 4px;
}
</style>