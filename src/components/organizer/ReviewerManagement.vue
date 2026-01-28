<template>
  <div class="reviewer-management">
    <div class="page-header">
      <h3>书评评委管理</h3>
      <p>管理评审任务分配和评委工作安排</p>
    </div>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item label="评委姓名">
          <el-input 
            v-model="filterForm.reviewerName" 
            placeholder="请输入评委姓名"
            clearable
          />
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable>
            <el-option label="待确认" value="pending" />
            <el-option label="已确认" value="confirmed" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchReviewTasks">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="showAssignDialog">分配任务</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 评审任务列表 -->
    <div class="tasks-table">
      <el-table :data="reviewTasks" border v-loading="loading">
        <el-table-column prop="projectName" label="项目名称" width="300" />
        <el-table-column prop="reviewerName" label="评委姓名" width="120" />
        <el-table-column prop="reviewerTitle" label="职称" width="100" />
        <el-table-column prop="status" label="任务状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="assignTime" label="分配时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.assignTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="confirmTime" label="确认时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.confirmTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="completeTime" label="完成时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.completeTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" @click="viewTaskDetail(scope.row)">详情</el-button>
            <el-button 
              size="small" 
              type="warning" 
              @click="reassignTask(scope.row)"
              v-if="scope.row.status === 'pending'"
            >
              重新分配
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
          @size-change="fetchReviewTasks"
          @current-change="fetchReviewTasks"
        />
      </div>
    </div>
    
    <!-- 分配任务对话框 -->
    <el-dialog v-model="assignDialog.visible" title="分配评审任务" width="600px">
      <el-form :model="assignDialog.form" label-width="100px">
        <el-form-item label="选择项目" required>
          <el-select v-model="assignDialog.form.projectId" placeholder="请选择项目">
            <el-option 
              v-for="project in availableProjects" 
              :key="project.id"
              :label="project.projectName"
              :value="project.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择评委" required>
          <el-select v-model="assignDialog.form.reviewerId" placeholder="请选择评委">
            <el-option 
              v-for="reviewer in availableReviewers" 
              :key="reviewer.id"
              :label="`${reviewer.name} (${reviewer.title})`"
              :value="reviewer.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmAssignTask" :loading="assignDialog.loading">
          确定分配
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 重新分配任务对话框 -->
    <el-dialog v-model="reassignDialog.visible" title="重新分配评审任务" width="600px">
      <div class="reassign-info">
        <el-alert 
          title="重新分配说明" 
          type="info" 
          :closable="false"
          style="margin-bottom: 20px;"
        >
          <template #default>
            <p>当前任务信息：</p>
            <ul>
              <li>项目：{{ reassignDialog.currentTask.projectName }}</li>
              <li>当前评委：{{ reassignDialog.currentTask.reviewerName }}</li>
              <li>任务状态：{{ getStatusText(reassignDialog.currentTask.status) }}</li>
            </ul>
          </template>
        </el-alert>
      </div>
      
      <el-form :model="reassignDialog.form" label-width="100px">
        <el-form-item label="选择新评委" required>
          <el-select 
            v-model="reassignDialog.form.newExpertId" 
            placeholder="请选择新的评委"
            style="width: 100%"
            filterable
          >
            <el-option 
              v-for="reviewer in availableReviewers" 
              :key="reviewer.id"
              :label="`${reviewer.name} (${reviewer.title}) - ${reviewer.organization}`"
              :value="reviewer.id"
              :disabled="reviewer.id === reassignDialog.currentTask.expertId"
            >
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>{{ reviewer.name }}</span>
                <div style="font-size: 12px; color: #999;">
                  <span>{{ reviewer.title }}</span>
                  <span style="margin-left: 8px;">{{ reviewer.organization }}</span>
                </div>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="重新分配原因">
          <el-input 
            v-model="reassignDialog.form.reason" 
            type="textarea" 
            :rows="3"
            placeholder="请输入重新分配的原因（可选）"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="reassignDialog.visible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="confirmReassignTask" 
          :loading="reassignDialog.loading"
          :disabled="!reassignDialog.form.newExpertId"
        >
          确定重新分配
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 任务详情对话框 -->
    <el-dialog v-model="taskDetailDialog.visible" title="评审任务详情" width="700px">
      <div v-loading="taskDetailDialog.loading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="任务ID">
            {{ taskDetailDialog.task.id }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目ID">
            {{ taskDetailDialog.task.projectId }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目名称" :span="2">
            <el-tag type="primary" size="large">{{ taskDetailDialog.task.projectName }}</el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="评委姓名">
            {{ taskDetailDialog.task.reviewerName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评委职称">
            {{ taskDetailDialog.task.reviewerTitle }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评委ID">
            {{ taskDetailDialog.task.expertId }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评审类型">
            <el-tag :type="taskDetailDialog.task.reviewType === 'review' ? 'primary' : 'success'">
              {{ taskDetailDialog.task.reviewType === 'review' ? '书面评审' : 
                 taskDetailDialog.task.reviewType === 'interview' ? '面谈评审' : '其他评审' }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="任务状态">
            <el-tag :type="getStatusType(taskDetailDialog.task.status)">
              {{ getStatusText(taskDetailDialog.task.status) }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="分配时间">
            {{ formatDate(taskDetailDialog.task.assignTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="确认时间">
            {{ formatDate(taskDetailDialog.task.confirmTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="完成时间">
            {{ formatDate(taskDetailDialog.task.completeTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="评审得分">
            <el-tag v-if="taskDetailDialog.task.score !== null" type="warning" size="large">
              {{ taskDetailDialog.task.score }} 分
            </el-tag>
            <span v-else style="color: #999;">未评分</span>
          </el-descriptions-item>
          
          <el-descriptions-item label="评审意见" :span="2">
            <div style="max-height: 150px; overflow-y: auto; padding: 8px; background: #f5f5f5; border-radius: 4px;">
              {{ taskDetailDialog.task.comments || '暂无评审意见' }}
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <template #footer>
        <el-button @click="taskDetailDialog.visible = false">关闭</el-button>
        <el-button 
          v-if="taskDetailDialog.task.status === 'pending'" 
          type="warning" 
          @click="reassignTask(taskDetailDialog.task)"
        >
          重新分配
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  competitionId: {
    type: String,
    required: true
  }
})

const loading = ref(false)
const reviewTasks = ref([])
const availableProjects = ref([])
const availableReviewers = ref([])

const filterForm = reactive({
  reviewerName: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const assignDialog = reactive({
  visible: false,
  loading: false,
  form: {
    projectId: null,
    reviewerId: null
  }
})

const reassignDialog = reactive({
  visible: false,
  loading: false,
  currentTask: {
    id: null,
    projectName: '',
    reviewerName: '',
    expertId: null,
    status: ''
  },
  form: {
    newExpertId: null,
    reason: ''
  }
})

const fetchReviewTasks = async () => {
  try {
    loading.value = true
    console.log('🔍 [DEBUG] 获取评审任务列表，竞赛ID:', props.competitionId)
    console.log('🔍 [DEBUG] 当前时间:', new Date().toLocaleTimeString())
    
    // 直接调用API而不是通过admin.js包装
    const params = new URLSearchParams({
      competitionId: props.competitionId,
      ...filterForm,
      page: pagination.page,
      size: pagination.size
    })
    
    const response = await fetch(`/api/admin/review-tasks?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    const result = await response.json()
    console.log('🔍 [DEBUG] 评审任务列表响应:', result)
    
    if (result.code === 200 && result.data) {
      console.log('🔍 [DEBUG] 开始处理', result.data.length, '个任务')
      
      // 处理每个任务，获取评委和项目详细信息
      const tasksWithDetails = await Promise.all(
        result.data.map(async (task, index) => {
          console.log(`🔍 [DEBUG] 处理任务 ${index + 1}:`, task.id, '专家ID:', task.expertId)
          const taskWithDetails = { ...task }
          
          // 获取评委信息
          try {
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
          } catch (error) {
            console.warn(`获取评委${task.expertId}信息失败:`, error)
          }
          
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
                  taskWithDetails.projectName = projectResult.data.projectName || projectResult.data.name || `项目ID: ${task.projectId}`
                  console.log(`🔍 [DEBUG] 项目${task.projectId}信息:`, projectResult.data.projectName || projectResult.data.name)
                }
              }
            }
          } catch (error) {
            console.warn(`获取项目${task.projectId}信息失败:`, error)
          }
          
          // 设置默认值
          if (!taskWithDetails.projectName) {
            taskWithDetails.projectName = `项目ID: ${task.projectId}`
          }
          if (!taskWithDetails.reviewerName) {
            taskWithDetails.reviewerName = `评委ID: ${task.expertId}`
          }
          if (!taskWithDetails.reviewerTitle) {
            taskWithDetails.reviewerTitle = '未知职称'
          }
          
          return taskWithDetails
        })
      )
      
      reviewTasks.value = tasksWithDetails
      
      console.log('🔍 [DEBUG] 最终任务列表长度:', tasksWithDetails.length)
      console.log('🔍 [DEBUG] 第一个任务详情:', tasksWithDetails[0])
      
      // 如果有分页信息
      if (result.total !== undefined) {
        pagination.total = result.total
      } else {
        pagination.total = result.data.length
      }
      
      console.log('🔍 [DEBUG] 处理后的任务列表:', reviewTasks.value)
    } else {
      console.warn('任务数据格式异常:', result)
      reviewTasks.value = []
    }
  } catch (error) {
    console.error('获取评审任务列表失败:', error)
    ElMessage.error('获取评审任务列表失败')
    reviewTasks.value = []
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  Object.keys(filterForm).forEach(key => {
    filterForm[key] = ''
  })
  pagination.page = 1
  fetchReviewTasks()
}

const getStatusType = (status) => {
  const statusMap = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: '待确认',
    confirmed: '已确认',
    completed: '已完成'
  }
  return statusMap[status] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

const taskDetailDialog = reactive({
  visible: false,
  loading: false,
  task: {
    id: null,
    projectName: '',
    projectId: null,
    reviewerName: '',
    reviewerTitle: '',
    expertId: null,
    status: '',
    assignTime: '',
    confirmTime: '',
    completeTime: '',
    reviewType: '',
    score: null,
    comments: ''
  }
})

const viewTaskDetail = async (task) => {
  try {
    taskDetailDialog.loading = true
    taskDetailDialog.visible = true
    
    console.log('🔍 [DEBUG] 查看任务详情:', task.id)
    
    // 设置基本信息
    taskDetailDialog.task = {
      id: task.id,
      projectName: task.projectName || '未知项目',
      projectId: task.projectId,
      reviewerName: task.reviewerName || '未知评委',
      reviewerTitle: task.reviewerTitle || '未知职称',
      expertId: task.expertId,
      status: task.status || 'pending',
      assignTime: task.assignTime || '',
      confirmTime: task.confirmTime || '',
      completeTime: task.completeTime || '',
      reviewType: task.reviewType || 'review',
      score: task.score || null,
      comments: task.comments || ''
    }
    
    // 如果项目名称还是显示为"项目ID: xxx"格式，尝试重新获取项目信息
    if (taskDetailDialog.task.projectName.startsWith('项目ID:') && task.projectId) {
      try {
        console.log('🔍 [DEBUG] 重新获取项目名称:', task.projectId)
        const projectResponse = await fetch(`/api/admin/projects/${task.projectId}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
        
        if (projectResponse.ok) {
          const projectResult = await projectResponse.json()
          if (projectResult.code === 200 && projectResult.data) {
            const realProjectName = projectResult.data.projectName || projectResult.data.name
            if (realProjectName) {
              taskDetailDialog.task.projectName = realProjectName
              console.log('✅ [DEBUG] 获取到真实项目名称:', realProjectName)
            }
          }
        }
      } catch (projectError) {
        console.warn('⚠️ [DEBUG] 重新获取项目名称失败:', projectError)
      }
    }
    
    // 获取任务详细信息
    try {
      const detailResponse = await fetch(`/api/admin/review-tasks/${task.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (detailResponse.ok) {
        const detailResult = await detailResponse.json()
        if (detailResult.code === 200 && detailResult.data) {
          const detail = detailResult.data
          
          // 更新详细信息
          taskDetailDialog.task = {
            ...taskDetailDialog.task,
            score: detail.score || null,
            comments: detail.comments || detail.reviewComments || '暂无评语'
          }
          
          console.log('✅ [DEBUG] 任务详情获取成功:', detail)
        }
      } else {
        console.warn('⚠️ [DEBUG] 获取任务详情失败:', detailResponse.status)
      }
    } catch (detailError) {
      console.warn('⚠️ [DEBUG] 获取任务详情异常:', detailError)
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] 查看任务详情失败:', error)
    ElMessage.error('获取任务详情失败')
  } finally {
    taskDetailDialog.loading = false
  }
}

const showAssignDialog = async () => {
  try {
    // 获取可分配的项目列表
    const projectsResponse = await fetch(`/api/admin/projects?competitionId=${props.competitionId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (projectsResponse.ok) {
      const projectsResult = await projectsResponse.json()
      if (projectsResult.code === 200) {
        availableProjects.value = projectsResult.data || []
      }
    }
    
    // 获取可用专家列表
    const expertsResponse = await fetch('/api/users?role=expert', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (expertsResponse.ok) {
      const expertsResult = await expertsResponse.json()
      if (expertsResult.code === 200) {
        availableReviewers.value = expertsResult.data || []
      }
    }
    
    assignDialog.visible = true
  } catch (error) {
    console.error('获取分配数据失败:', error)
    ElMessage.error('获取分配数据失败')
  }
}

const reassignTask = async (task) => {
  try {
    // 获取可用专家列表
    const expertsResponse = await fetch('/api/users?role=expert', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!expertsResponse.ok) {
      ElMessage.error('获取专家列表失败')
      return
    }
    
    const expertsResult = await expertsResponse.json()
    if (expertsResult.code !== 200) {
      ElMessage.error('获取专家列表失败')
      return
    }
    
    // 获取专家详细信息，包括机构信息
    const expertsWithDetails = await Promise.all(
      (expertsResult.data || []).map(async (expert) => {
        try {
          // 获取专家详细信息
          const detailResponse = await fetch(`/api/users/${expert.id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          })
          
          if (detailResponse.ok) {
            const detailResult = await detailResponse.json()
            if (detailResult.code === 200 && detailResult.data) {
              return {
                id: expert.id,
                name: detailResult.data.name || expert.name || `专家${expert.id}`,
                title: detailResult.data.title || '未知职称',
                organization: detailResult.data.institutionName || detailResult.data.organization || '未知机构'
              }
            }
          }
          
          // 如果获取详细信息失败，使用基本信息
          return {
            id: expert.id,
            name: expert.name || `专家${expert.id}`,
            title: expert.title || '未知职称',
            organization: expert.institutionName || expert.organization || '未知机构'
          }
        } catch (error) {
          console.warn(`获取专家${expert.id}详细信息失败:`, error)
          return {
            id: expert.id,
            name: expert.name || `专家${expert.id}`,
            title: '未知职称',
            organization: '未知机构'
          }
        }
      })
    )
    
    // 更新可用评委列表
    availableReviewers.value = expertsWithDetails
    
    // 设置当前任务信息
    reassignDialog.currentTask = {
      id: task.id,
      projectName: task.projectName || `项目ID: ${task.projectId}`,
      reviewerName: task.reviewerName || `评委ID: ${task.expertId}`,
      expertId: task.expertId,
      status: task.status
    }
    
    // 重置表单
    reassignDialog.form.newExpertId = null
    reassignDialog.form.reason = ''
    
    // 显示对话框
    reassignDialog.visible = true
    
  } catch (error) {
    console.error('准备重新分配失败:', error)
    ElMessage.error('获取专家列表失败')
  }
}

const confirmAssignTask = async () => {
  if (!assignDialog.form.projectId || !assignDialog.form.reviewerId) {
    ElMessage.error('请选择项目和评委')
    return
  }
  
  try {
    assignDialog.loading = true
    
    const response = await fetch('/api/admin/review-tasks', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        competitionId: props.competitionId,
        projectId: assignDialog.form.projectId,
        expertId: assignDialog.form.reviewerId,
        reviewType: 'review'
      })
    })
    
    if (response.ok) {
      const result = await response.json()
      if (result.code === 200) {
        ElMessage.success('任务分配成功')
        assignDialog.visible = false
        
        // 重置表单
        assignDialog.form.projectId = null
        assignDialog.form.reviewerId = null
        
        // 刷新列表
        await fetchReviewTasks()
      } else {
        ElMessage.error(`分配失败: ${result.message}`)
      }
    } else {
      ElMessage.error('分配任务失败')
    }
  } catch (error) {
    console.error('分配任务失败:', error)
    ElMessage.error('分配任务失败')
  } finally {
    assignDialog.loading = false
  }
}

const confirmReassignTask = async () => {
  if (!reassignDialog.form.newExpertId) {
    ElMessage.error('请选择新的评委')
    return
  }
  
  try {
    reassignDialog.loading = true
    
    console.log('🔄 [DEBUG] 开始重新分配任务:', {
      taskId: reassignDialog.currentTask.id,
      oldExpertId: reassignDialog.currentTask.expertId,
      newExpertId: reassignDialog.form.newExpertId,
      reason: reassignDialog.form.reason
    })
    
    // 方案1: 先删除旧任务，再创建新任务
    // 注意：这里需要根据实际后端API调整实现方式
    
    // 第一步：获取当前任务的详细信息
    const taskResponse = await fetch(`/api/admin/review-tasks?competitionId=${props.competitionId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!taskResponse.ok) {
      throw new Error('获取任务信息失败')
    }
    
    const taskResult = await taskResponse.json()
    const currentTask = taskResult.data?.find(task => task.id === reassignDialog.currentTask.id)
    
    if (!currentTask) {
      throw new Error('找不到当前任务')
    }
    
    console.log('🔍 [DEBUG] 找到当前任务:', currentTask)
    
    // 第二步：创建新的评审任务
    const createResponse = await fetch('/api/admin/review-tasks', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        competitionId: props.competitionId,
        projectId: currentTask.projectId,
        expertId: reassignDialog.form.newExpertId,
        reviewType: currentTask.reviewType || 'review'
      })
    })
    
    if (!createResponse.ok) {
      const errorResult = await createResponse.json()
      throw new Error(errorResult.message || '创建新任务失败')
    }
    
    const createResult = await createResponse.json()
    if (createResult.code !== 200) {
      throw new Error(createResult.message || '创建新任务失败')
    }
    
    console.log('✅ [DEBUG] 新任务创建成功:', createResult.data)
    
    // 第三步：删除旧任务（如果后端支持DELETE API）
    // 注意：当前后端可能不支持DELETE，这种情况下需要手动处理或联系后端添加API
    try {
      const deleteResponse = await fetch(`/api/admin/review-tasks/${reassignDialog.currentTask.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (deleteResponse.ok) {
        console.log('✅ [DEBUG] 旧任务删除成功')
      } else {
        console.warn('⚠️ [DEBUG] 旧任务删除失败，可能需要手动处理')
        // 不抛出错误，因为新任务已经创建成功
      }
    } catch (deleteError) {
      console.warn('⚠️ [DEBUG] 删除旧任务时出错:', deleteError)
      // 不抛出错误，因为新任务已经创建成功
    }
    
    // 获取新评委信息用于显示
    const newReviewer = availableReviewers.value.find(r => r.id === reassignDialog.form.newExpertId)
    const newReviewerName = newReviewer ? `${newReviewer.name} (${newReviewer.title})` : '新评委'
    
    ElMessage.success(`任务重新分配成功！已分配给：${newReviewerName}`)
    
    // 关闭对话框
    reassignDialog.visible = false
    
    // 重置表单
    reassignDialog.form.newExpertId = null
    reassignDialog.form.reason = ''
    reassignDialog.currentTask = {
      id: null,
      projectName: '',
      reviewerName: '',
      expertId: null,
      status: ''
    }
    
    // 刷新任务列表
    await fetchReviewTasks()
    
  } catch (error) {
    console.error('❌ [DEBUG] 重新分配任务失败:', error)
    ElMessage.error(`重新分配失败: ${error.message}`)
  } finally {
    reassignDialog.loading = false
  }
}

onMounted(() => {
  fetchReviewTasks()
})
</script>

<style scoped>
.reviewer-management {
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

.tasks-table {
  background: white;
  border-radius: 6px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>