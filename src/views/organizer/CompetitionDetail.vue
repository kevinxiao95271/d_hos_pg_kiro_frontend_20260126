<template>
  <div class="organizer-competition-detail">
    <div class="detail-header">
      <h2>{{ competitionInfo.name }}</h2>
      
      <!-- 跑马灯进度条 -->
      <div class="progress-bar">
        <el-steps :active="currentPhase" align-center>
          <el-step title="报名">
            <template #description>
              {{ formatDateRange(competitionInfo.registrationStartTime, competitionInfo.registrationEndTime) }}
            </template>
          </el-step>
          <el-step title="书审">
            <template #description>
              {{ formatDateRange(competitionInfo.reviewStartTime, competitionInfo.reviewEndTime) }}
            </template>
          </el-step>
          <el-step title="面谈">
            <template #description>
              {{ formatDateRange(competitionInfo.interviewStartTime, competitionInfo.interviewEndTime) }}
            </template>
          </el-step>
          <el-step title="决赛">
            <template #description>
              {{ formatDateRange(competitionInfo.finalStartTime, competitionInfo.finalEndTime) }}
            </template>
          </el-step>
        </el-steps>
      </div>
    </div>
    
    <div class="detail-content">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="报名与分组" name="registration">
          <RegistrationGrouping :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="书评评委" name="reviewers">
          <ReviewerManagement :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="审查评分情况" name="review-scores">
          <ReviewScores :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="入围管理" name="qualification">
          <QualificationManagement :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="面谈分组" name="interview-grouping">
          <InterviewGrouping :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="面谈评分情况" name="interview-scores">
          <InterviewScores :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="决赛分组" name="final-grouping">
          <FinalGrouping :competition-id="competitionId" />
        </el-tab-pane>
        
        <el-tab-pane label="比赛结果公布" name="results">
          <ResultsPublication :competition-id="competitionId" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

// 这些组件使用可用的API数据
import RegistrationGrouping from '@/components/organizer/RegistrationGrouping.vue'
import ReviewerManagement from '@/components/organizer/ReviewerManagement.vue'
import ReviewScores from '@/components/organizer/ReviewScores.vue'
import QualificationManagement from '@/components/organizer/QualificationManagement.vue'

// 这些组件使用前端模拟数据 - 使用内联组件避免文件问题
import InterviewScores from '@/components/organizer/InterviewScores.vue'
import ResultsPublication from '@/components/organizer/ResultsPublication.vue'

// 面谈分组组件 - 使用现有API
const InterviewGrouping = {
  props: ['competitionId'],
  template: `
    <div style="padding: 20px;">
      <h3 style="color: #333; margin-bottom: 10px;">面谈分组</h3>
      <p style="color: #666; margin-bottom: 20px;">管理入围项目的面谈分组安排</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 6px; margin-bottom: 20px;">
        <el-button type="primary" @click="refreshData">刷新数据</el-button>
        <el-button type="success" @click="exportGroups">导出分组</el-button>
      </div>
      
      <div style="background: white; border-radius: 6px; padding: 20px;">
        <el-table :data="projects" border v-loading="loading">
          <el-table-column prop="projectName" label="项目名称" width="300" />
          <el-table-column prop="institutionName" label="医疗机构" width="200" />
          <el-table-column prop="participantName" label="负责人" width="100" />
          <el-table-column prop="groupCode" label="面谈分组" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.groupCode" type="primary">
                {{ scope.row.groupCode }}
              </el-tag>
              <el-tag v-else type="warning">未分组</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="primary" @click="changeGroup(scope.row)">
                变更分组
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  `,
  data() {
    return {
      loading: false,
      projects: []
    }
  },
  async mounted() {
    await this.fetchProjects()
  },
  methods: {
    async fetchProjects() {
      try {
        this.loading = true
        // 使用现有的项目API获取入围项目
        const response = await fetch('/api/admin/competitions/' + this.competitionId + '/advancement', {
          headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token')
          }
        })
        const result = await response.json()
        if (result.code === 200) {
          this.projects = result.data || []
        }
      } catch (error) {
        console.error('获取面谈分组数据失败:', error)
      } finally {
        this.loading = false
      }
    },
    async refreshData() {
      await this.fetchProjects()
      this.$message.success('数据已刷新')
    },
    exportGroups() {
      this.$message.info('导出功能开发中...')
    },
    async changeGroup(project) {
      try {
        const { value: newGroup } = await this.$prompt('请输入新的面谈分组', '变更分组', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputValue: project.groupCode || ''
        })
        
        if (newGroup) {
          const response = await fetch('/api/admin/projects/' + project.id + '/group', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + localStorage.getItem('token')
            },
            body: JSON.stringify({ groupCode: newGroup })
          })
          
          if (response.ok) {
            this.$message.success('分组变更成功')
            await this.fetchProjects()
          } else {
            this.$message.error('分组变更失败')
          }
        }
      } catch (error) {
        console.error('变更分组失败:', error)
      }
    }
  }
}

// 决赛分组组件 - 使用现有API
const FinalGrouping = {
  props: ['competitionId'],
  template: `
    <div style="padding: 20px;">
      <h3 style="color: #333; margin-bottom: 10px;">决赛分组</h3>
      <p style="color: #666; margin-bottom: 20px;">管理进入决赛项目的分组安排</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 6px; margin-bottom: 20px;">
        <el-button type="primary" @click="refreshData">刷新数据</el-button>
        <el-button type="success" @click="exportGroups">导出分组</el-button>
        <el-button type="warning" @click="scheduleFinale">安排决赛时间</el-button>
      </div>
      
      <div style="background: white; border-radius: 6px; padding: 20px;">
        <el-table :data="projects" border v-loading="loading">
          <el-table-column type="index" label="排名" width="60" />
          <el-table-column prop="projectName" label="项目名称" width="300" />
          <el-table-column prop="institutionName" label="医疗机构" width="200" />
          <el-table-column prop="totalScore" label="总分" width="100" align="center">
            <template #default="scope">
              <span style="font-weight: bold; color: #409eff;">{{ scope.row.totalScore || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="groupCode" label="决赛分组" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.groupCode" type="success">
                {{ scope.row.groupCode }}
              </el-tag>
              <el-tag v-else type="warning">未分组</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="primary" @click="changeFinalGroup(scope.row)">
                变更分组
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  `,
  data() {
    return {
      loading: false,
      projects: []
    }
  },
  async mounted() {
    await this.fetchProjects()
  },
  methods: {
    async fetchProjects() {
      try {
        this.loading = true
        // 使用现有的入围项目API
        const response = await fetch('/api/admin/competitions/' + this.competitionId + '/advancement', {
          headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('token')
          }
        })
        const result = await response.json()
        if (result.code === 200) {
          this.projects = result.data || []
        }
      } catch (error) {
        console.error('获取决赛分组数据失败:', error)
      } finally {
        this.loading = false
      }
    },
    async refreshData() {
      await this.fetchProjects()
      this.$message.success('数据已刷新')
    },
    exportGroups() {
      this.$message.info('导出功能开发中...')
    },
    scheduleFinale() {
      this.$message.info('安排决赛时间功能开发中...')
    },
    async changeFinalGroup(project) {
      try {
        const { value: newGroup } = await this.$prompt('请输入新的决赛分组', '变更分组', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          inputValue: project.groupCode || ''
        })
        
        if (newGroup) {
          const response = await fetch('/api/admin/projects/' + project.id + '/group', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + localStorage.getItem('token')
            },
            body: JSON.stringify({ groupCode: newGroup })
          })
          
          if (response.ok) {
            this.$message.success('决赛分组变更成功')
            await this.fetchProjects()
          } else {
            this.$message.error('决赛分组变更失败')
          }
        }
      } catch (error) {
        console.error('变更决赛分组失败:', error)
      }
    }
  }
}

const route = useRoute()
const competitionId = route.params.id

const competitionInfo = ref({})
const activeTab = ref('registration')

const currentPhase = computed(() => {
  // 计算当前阶段逻辑
  return 0
})

const formatDateRange = (start, end) => {
  if (!start || !end) return '待定'
  const startDate = new Date(start).toLocaleDateString()
  const endDate = new Date(end).toLocaleDateString()
  return `${startDate} - ${endDate}`
}

const fetchCompetitionInfo = async () => {
  try {
    // 模拟数据
    competitionInfo.value = {
      name: '2024年医疗质量管理竞赛',
      registrationStartTime: '2024-01-15',
      registrationEndTime: '2024-01-25',
      reviewStartTime: '2024-01-26',
      reviewEndTime: '2024-02-05',
      interviewStartTime: '2024-02-06',
      interviewEndTime: '2024-02-15',
      finalStartTime: '2024-02-16',
      finalEndTime: '2024-02-20'
    }
  } catch (error) {
    ElMessage.error('获取赛事信息失败')
  }
}

onMounted(() => {
  fetchCompetitionInfo()
})
</script>

<style scoped>
.organizer-competition-detail {
  padding: 20px;
}

.detail-header {
  background: white;
  padding: 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.detail-header h2 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.progress-bar {
  max-width: 800px;
  margin: 0 auto;
}

.detail-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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