<template>
  <div class="registration-grouping">
    <div class="page-header">
      <h3>报名与分组管理</h3>
      <p>管理参赛项目的报名状态和分组情况</p>
    </div>
    
    <!-- 筛选条件 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item label="机构名称">
          <el-input 
            v-model="filterForm.institutionName" 
            placeholder="请输入机构名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="竞赛组别">
          <el-select v-model="filterForm.groupType" placeholder="请选择组别" clearable>
            <el-option label="基层组" value="basic" />
            <el-option label="综合组" value="comprehensive" />
          </el-select>
        </el-form-item>
        <el-form-item label="分组">
          <el-select v-model="filterForm.groupCode" placeholder="请选择分组" clearable>
            <el-option label="A1" value="A1" />
            <el-option label="A2" value="A2" />
            <el-option label="A3" value="A3" />
            <el-option label="B1" value="B1" />
            <el-option label="B2" value="B2" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目名称">
          <el-input 
            v-model="filterForm.projectName" 
            placeholder="请输入项目名称"
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchProjects">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 项目列表 -->
    <div class="projects-table">
      <el-table :data="projects" border v-loading="loading">
        <el-table-column prop="projectName" label="项目名称" width="300" />
        <el-table-column prop="projectNo" label="项目编号" width="120" />
        <el-table-column prop="institutionName" label="医疗机构名称" width="200" />
        <el-table-column prop="groupType" label="竞赛组别" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.groupType === 'basic' ? 'success' : 'primary'">
              {{ scope.row.groupType === 'basic' ? '基层组' : '综合组' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="groupCode" label="分组" width="80" />
        <el-table-column prop="registrationTime" label="报名时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.registrationTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="participantName" label="报名人" width="100" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
            <el-button size="small" type="primary" @click="changeGroup(scope.row)">
              变更分组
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
          @size-change="fetchProjects"
          @current-change="fetchProjects"
        />
      </div>
    </div>
    
    <!-- 变更分组对话框 -->
    <el-dialog v-model="groupDialog.visible" title="变更分组" width="500px">
      <el-form :model="groupDialog.form" label-width="100px">
        <el-form-item label="当前分组">
          <span>{{ groupDialog.currentGroup }}</span>
        </el-form-item>
        
        <el-form-item label="组别类型" required>
          <el-select v-model="groupDialog.form.groupType" placeholder="请选择组别类型" @change="onGroupTypeChange">
            <el-option label="基层组" value="basic" />
            <el-option label="综合组" value="comprehensive" />
            <el-option label="决赛组" value="final" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="新分组" required>
          <el-select 
            v-model="groupDialog.form.groupCode" 
            placeholder="请选择新分组"
            :disabled="!groupDialog.form.groupType"
          >
            <el-option 
              v-for="group in groupDialog.availableGroups" 
              :key="group.value"
              :label="group.label" 
              :value="group.value" 
            />
          </el-select>
          <div v-if="!groupDialog.form.groupType" style="font-size: 12px; color: #999; margin-top: 4px;">
            请先选择组别类型
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="groupDialog.visible = false">取消</el-button>
        <el-button 
          type="primary" 
          @click="confirmGroupChange" 
          :loading="groupDialog.loading"
          :disabled="!groupDialog.form.groupType || !groupDialog.form.groupCode"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 项目详情对话框 -->
    <el-dialog v-model="projectDetailDialog.visible" title="项目详情" width="800px">
      <div v-loading="projectDetailDialog.loading">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目名称" :span="2">
            <el-tag type="primary" size="large">{{ projectDetailDialog.project.projectName }}</el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="项目编号">
            {{ projectDetailDialog.project.projectNo }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目ID">
            {{ projectDetailDialog.project.id }}
          </el-descriptions-item>
          
          <el-descriptions-item label="医疗机构">
            {{ projectDetailDialog.project.institutionName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="报名人">
            {{ projectDetailDialog.project.participantName }}
          </el-descriptions-item>
          
          <el-descriptions-item label="竞赛组别">
            <el-tag :type="projectDetailDialog.project.groupType === 'basic' ? 'success' : 'primary'">
              {{ projectDetailDialog.project.groupType === 'basic' ? '基层组' : 
                 projectDetailDialog.project.groupType === 'comprehensive' ? '综合组' : 
                 projectDetailDialog.project.groupType === 'final' ? '决赛组' : '未分组' }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="分组">
            <el-tag v-if="projectDetailDialog.project.groupCode" type="warning">
              {{ projectDetailDialog.project.groupCode }}
            </el-tag>
            <span v-else style="color: #999;">未分组</span>
          </el-descriptions-item>
          
          <el-descriptions-item label="报名时间" :span="2">
            {{ formatDate(projectDetailDialog.project.registrationTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="项目描述" :span="2">
            <div style="max-height: 200px; overflow-y: auto; padding: 8px; background: #f5f5f5; border-radius: 4px;">
              {{ projectDetailDialog.project.description || '暂无描述' }}
            </div>
          </el-descriptions-item>
          
          <el-descriptions-item label="提交材料" :span="2">
            <div v-if="projectDetailDialog.project.materials && projectDetailDialog.project.materials.length > 0">
              <el-tag 
                v-for="(material, index) in projectDetailDialog.project.materials" 
                :key="index"
                style="margin-right: 8px; margin-bottom: 4px;"
              >
                {{ material.name || material.fileName || `材料${index + 1}` }}
              </el-tag>
            </div>
            <span v-else style="color: #999;">暂无材料</span>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      
      <template #footer>
        <el-button @click="projectDetailDialog.visible = false">关闭</el-button>
        <el-button type="primary" @click="changeGroup(projectDetailDialog.project)">
          变更分组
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
const projects = ref([])

const filterForm = reactive({
  institutionName: '',
  groupType: '',
  groupCode: '',
  projectName: ''
})

const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

const groupDialog = reactive({
  visible: false,
  loading: false,
  projectId: null,
  currentGroup: '',
  currentGroupType: '', // 添加当前项目的组别类型
  availableGroups: [],
  form: {
    groupType: '', // 添加组别类型字段
    groupCode: ''
  }
})

const projectDetailDialog = reactive({
  visible: false,
  loading: false,
  project: {
    id: null,
    projectName: '',
    projectNo: '',
    institutionName: '',
    participantName: '',
    groupType: '',
    groupCode: '',
    registrationTime: '',
    description: '',
    materials: []
  }
})

const fetchProjects = async () => {
  try {
    loading.value = true
    console.log('🔍 [DEBUG] 获取管理员项目列表，竞赛ID:', props.competitionId)
    console.log('🔍 [DEBUG] 当前时间:', new Date().toLocaleTimeString())
    
    const params = new URLSearchParams({
      competitionId: props.competitionId,
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    })
    
    // 直接调用API而不是通过admin.js包装
    const response = await fetch(`/api/admin/projects?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    const result = await response.json()
    console.log('🔍 [DEBUG] 管理员项目列表响应:', result)
    
    if (result.code === 200 && result.data) {
      console.log('🔍 [DEBUG] 开始处理', result.data.length, '个项目')
      
      // 处理每个项目，获取机构和参与者详细信息
      const projectsWithDetails = await Promise.all(
        result.data.map(async (project, index) => {
          console.log(`🔍 [DEBUG] 处理项目 ${index + 1}:`, project.id, '机构ID:', project.institutionId, '参与者ID:', project.participantId)
          const projectWithDetails = { ...project }
          
          // 获取机构信息
          try {
            if (project.institutionId) {
              const institutionResponse = await fetch(`/api/institutions/${project.institutionId}`, {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              })
              
              if (institutionResponse.ok) {
                const institutionResult = await institutionResponse.json()
                if (institutionResult.code === 200 && institutionResult.data) {
                  projectWithDetails.institutionName = institutionResult.data.name || `机构ID: ${project.institutionId}`
                  console.log(`🔍 [DEBUG] 机构${project.institutionId}信息:`, institutionResult.data.name)
                }
              }
            }
          } catch (error) {
            console.warn(`获取机构${project.institutionId}信息失败:`, error)
          }
          
          // 获取参与者信息
          try {
            if (project.participantId) {
              const participantResponse = await fetch(`/api/users/${project.participantId}`, {
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
              })
              
              if (participantResponse.ok) {
                const participantResult = await participantResponse.json()
                if (participantResult.code === 200 && participantResult.data) {
                  projectWithDetails.participantName = participantResult.data.name || `用户ID: ${project.participantId}`
                  console.log(`🔍 [DEBUG] 参与者${project.participantId}信息:`, participantResult.data.name)
                }
              }
            }
          } catch (error) {
            console.warn(`获取参与者${project.participantId}信息失败:`, error)
          }
          
          // 设置默认值
          if (!projectWithDetails.institutionName) {
            projectWithDetails.institutionName = project.institutionId ? `机构ID: ${project.institutionId}` : '未知机构'
          }
          if (!projectWithDetails.participantName) {
            projectWithDetails.participantName = project.participantId ? `用户ID: ${project.participantId}` : '未知'
          }
          
          return projectWithDetails
        })
      )
      
      projects.value = projectsWithDetails
      
      console.log('🔍 [DEBUG] 最终项目列表长度:', projectsWithDetails.length)
      console.log('🔍 [DEBUG] 第一个项目详情:', projectsWithDetails[0])
      
      // 如果有分页信息
      if (result.total !== undefined) {
        pagination.total = result.total
      } else {
        pagination.total = result.data.length
      }
      
      console.log('🔍 [DEBUG] 处理后的项目列表:', projects.value)
    } else {
      console.warn('项目数据格式异常:', response.data)
      projects.value = []
    }
  } catch (error) {
    console.error('获取项目列表失败:', error)
    ElMessage.error('获取项目列表失败')
    projects.value = []
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  Object.keys(filterForm).forEach(key => {
    filterForm[key] = ''
  })
  pagination.page = 1
  fetchProjects()
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString()
}

const viewDetail = async (project) => {
  try {
    projectDetailDialog.loading = true
    projectDetailDialog.visible = true
    
    console.log('🔍 [DEBUG] 查看项目详情:', project.id)
    
    // 设置基本信息
    projectDetailDialog.project = {
      id: project.id,
      projectName: project.projectName || '未知项目',
      projectNo: project.projectNo || '无编号',
      institutionName: project.institutionName || '未知机构',
      participantName: project.participantName || '未知',
      groupType: project.groupType || '未分组',
      groupCode: project.groupCode || '未分组',
      registrationTime: project.registrationTime || '未知',
      description: '',
      materials: []
    }
    
    // 获取项目详细信息
    try {
      const detailResponse = await fetch(`/api/admin/projects/${project.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (detailResponse.ok) {
        const detailResult = await detailResponse.json()
        if (detailResult.code === 200 && detailResult.data) {
          const detail = detailResult.data
          
          // 更新详细信息
          projectDetailDialog.project = {
            ...projectDetailDialog.project,
            description: detail.description || detail.projectDescription || '暂无描述',
            materials: detail.materials || []
          }
          
          console.log('✅ [DEBUG] 项目详情获取成功:', detail)
        }
      } else {
        console.warn('⚠️ [DEBUG] 获取项目详情失败:', detailResponse.status)
      }
    } catch (detailError) {
      console.warn('⚠️ [DEBUG] 获取项目详情异常:', detailError)
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] 查看项目详情失败:', error)
    ElMessage.error('获取项目详情失败')
  } finally {
    projectDetailDialog.loading = false
  }
}

const changeGroup = (project) => {
  console.log('🔄 [DEBUG] 准备变更分组:', {
    projectId: project.id,
    projectName: project.projectName,
    currentGroupType: project.groupType,
    currentGroupCode: project.groupCode
  })
  
  groupDialog.projectId = project.id
  groupDialog.currentGroup = `${project.groupType === 'basic' ? '基层组' : project.groupType === 'comprehensive' ? '综合组' : '决赛组'} - ${project.groupCode || '未分组'}`
  groupDialog.currentGroupType = project.groupType || 'basic' // 保存当前项目的组别类型
  
  // 设置表单的初始值
  groupDialog.form.groupType = project.groupType || 'basic' // 保持原有的组别类型
  groupDialog.form.groupCode = project.groupCode || ''
  
  // 根据项目的组别类型设置可用的分组选项
  groupDialog.availableGroups = getAvailableGroups(project.groupType)
  
  groupDialog.visible = true
}

// 根据组别类型获取可用的分组选项
const getAvailableGroups = (groupType) => {
  if (groupType === 'basic') {
    // 基层组的分组选项
    return [
      { label: 'A1', value: 'A1' },
      { label: 'A2', value: 'A2' },
      { label: 'A3', value: 'A3' }
    ]
  } else if (groupType === 'comprehensive') {
    // 综合组的分组选项
    return [
      { label: 'B1', value: 'B1' },
      { label: 'B2', value: 'B2' },
      { label: 'B3', value: 'B3' }
    ]
  } else if (groupType === 'final') {
    // 决赛组的分组选项
    return [
      { label: 'F1', value: 'F1' },
      { label: 'F2', value: 'F2' },
      { label: 'F3', value: 'F3' }
    ]
  } else {
    // 未知组别，提供所有选项
    return [
      { label: 'A1', value: 'A1' },
      { label: 'A2', value: 'A2' },
      { label: 'A3', value: 'A3' },
      { label: 'B1', value: 'B1' },
      { label: 'B2', value: 'B2' },
      { label: 'B3', value: 'B3' },
      { label: 'F1', value: 'F1' },
      { label: 'F2', value: 'F2' },
      { label: 'F3', value: 'F3' }
    ]
  }
}

// 处理组别类型变更
const onGroupTypeChange = (newGroupType) => {
  console.log('🔄 [DEBUG] 组别类型变更:', newGroupType)
  
  // 更新可用分组选项
  groupDialog.availableGroups = getAvailableGroups(newGroupType)
  
  // 清空当前选择的分组代码，因为不同组别的分组代码不同
  groupDialog.form.groupCode = ''
  
  console.log('🔍 [DEBUG] 更新后的可用分组:', groupDialog.availableGroups)
}

const confirmGroupChange = async () => {
  // 验证必填字段
  if (!groupDialog.form.groupType) {
    ElMessage.error('组别类型不能为空')
    return
  }
  
  if (!groupDialog.form.groupCode) {
    ElMessage.error('请选择新分组')
    return
  }
  
  try {
    groupDialog.loading = true
    
    console.log('🔄 [DEBUG] 开始变更分组:', {
      projectId: groupDialog.projectId,
      currentGroup: groupDialog.currentGroup,
      currentGroupType: groupDialog.currentGroupType,
      newGroupType: groupDialog.form.groupType,
      newGroupCode: groupDialog.form.groupCode
    })
    
    // 构建符合后端要求的请求体
    const requestBody = {
      groupType: groupDialog.form.groupType.trim(), // 确保不是空字符串或空格
      groupCode: groupDialog.form.groupCode.trim()  // 确保不是空字符串或空格
    }
    
    console.log('🔍 [DEBUG] 请求体:', requestBody)
    
    const response = await fetch(`/api/admin/projects/${groupDialog.projectId}/group`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    })
    
    console.log('🔍 [DEBUG] 分组变更API响应状态:', response.status)
    
    if (response.ok) {
      const result = await response.json()
      console.log('🔍 [DEBUG] 分组变更API响应数据:', result)
      
      if (result.code === 200) {
        const groupTypeText = groupDialog.form.groupType === 'basic' ? '基层组' : 
                             groupDialog.form.groupType === 'comprehensive' ? '综合组' : '决赛组'
        ElMessage.success(`分组变更成功！已变更为: ${groupTypeText} - ${groupDialog.form.groupCode}`)
        groupDialog.visible = false
        
        // 重置表单
        groupDialog.form.groupType = ''
        groupDialog.form.groupCode = ''
        groupDialog.projectId = null
        groupDialog.currentGroup = ''
        groupDialog.currentGroupType = ''
        groupDialog.availableGroups = []
        
        // 刷新列表
        await fetchProjects()
      } else {
        console.error('❌ [DEBUG] 分组变更业务失败:', result)
        ElMessage.error(`变更分组失败: ${result.message || '未知错误'}`)
      }
    } else {
      // 获取详细的错误信息
      let errorMessage = '变更分组失败'
      try {
        const errorResult = await response.json()
        console.error('❌ [DEBUG] 分组变更HTTP错误:', response.status, errorResult)
        
        // 特殊处理验证错误
        if (response.status === 400 && errorResult.message) {
          if (errorResult.message.includes('groupType') && errorResult.message.includes('NotBlank')) {
            errorMessage = '组别类型不能为空，请检查数据格式'
          } else if (errorResult.message.includes('groupCode') && errorResult.message.includes('NotBlank')) {
            errorMessage = '分组编码不能为空，请选择有效分组'
          } else {
            errorMessage = `参数验证失败: ${errorResult.message}`
          }
        } else {
          errorMessage = `变更分组失败 (${response.status}): ${errorResult.message || errorResult.error || '服务器错误'}`
        }
      } catch (parseError) {
        console.error('❌ [DEBUG] 无法解析错误响应:', parseError)
        errorMessage = `变更分组失败 (${response.status}): 服务器响应异常`
      }
      
      ElMessage.error(errorMessage)
    }
  } catch (error) {
    console.error('❌ [DEBUG] 变更分组网络错误:', error)
    
    let errorMessage = '变更分组失败'
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      errorMessage = '网络连接失败，请检查网络连接'
    } else if (error.message.includes('JSON')) {
      errorMessage = '服务器响应格式错误'
    } else {
      errorMessage = `变更分组失败: ${error.message}`
    }
    
    ElMessage.error(errorMessage)
  } finally {
    groupDialog.loading = false
  }
}

onMounted(() => {
  fetchProjects()
})
</script>

<style scoped>
.registration-grouping {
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

.projects-table {
  background: white;
  border-radius: 6px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>