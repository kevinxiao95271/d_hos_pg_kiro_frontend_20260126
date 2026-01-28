<template>
  <div class="basic-info-form">
    <div class="form-section">
      <h3 class="section-title">机构基本信息</h3>
      <div class="org-info">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="机构名称">
            {{ organizationInfo.name || '加载中...' }}
          </el-descriptions-item>
          <el-descriptions-item label="机构类型">
            {{ organizationInfo.type || '加载中...' }}
          </el-descriptions-item>
          <el-descriptions-item label="联系地址">
            {{ organizationInfo.address || '加载中...' }}
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            {{ organizationInfo.phone || '加载中...' }}
          </el-descriptions-item>
        </el-descriptions>
        <el-alert
          title="如需修改机构信息，请联系赛事组织者"
          type="info"
          :closable="false"
          style="margin-top: 15px;"
        />
      </div>
    </div>
    
    <div class="form-section">
      <h3 class="section-title">参赛项目信息</h3>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="参赛项目名称" prop="projectName">
          <el-input
            v-model="formData.projectName"
            placeholder="请输入参赛项目名称（不超过100字）"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
      </el-form>
    </div>
    
    <div class="form-section">
      <h3 class="section-title">项目参与人员</h3>
      <div class="participants-section">
        <div class="section-header">
          <span>最多可添加10人</span>
          <el-button
            type="primary"
            size="small"
            @click="addParticipant"
            :disabled="formData.participants.length >= 10"
          >
            添加人员
          </el-button>
        </div>
        
        <div v-if="formData.participants.length === 0" class="empty-state">
          <el-empty description="暂无参与人员，请点击添加人员" />
        </div>
        
        <div v-else class="participants-list">
          <div
            v-for="(participant, index) in formData.participants"
            :key="index"
            class="participant-item"
          >
            <el-form
              :model="participant"
              :rules="participantRules"
              inline
              class="participant-form"
            >
              <el-form-item label="姓名" prop="name">
                <el-input v-model="participant.name" placeholder="请输入姓名" />
              </el-form-item>
              <el-form-item label="职称" prop="title">
                <el-input v-model="participant.title" placeholder="请输入职称" />
              </el-form-item>
              <el-form-item label="科室" prop="department">
                <el-input v-model="participant.department" placeholder="请输入科室" />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="danger"
                  size="small"
                  @click="removeParticipant(index)"
                >
                  删除
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
    
    <div class="form-section">
      <h3 class="section-title">辅导员</h3>
      <div class="mentors-section">
        <div class="section-header">
          <span>最多可添加10人</span>
          <el-button
            type="primary"
            size="small"
            @click="addMentor"
            :disabled="formData.mentors.length >= 10"
          >
            添加辅导员
          </el-button>
        </div>
        
        <div v-if="formData.mentors.length === 0" class="empty-state">
          <el-empty description="暂无辅导员，请点击添加辅导员" />
        </div>
        
        <div v-else class="mentors-list">
          <div
            v-for="(mentor, index) in formData.mentors"
            :key="index"
            class="mentor-item"
          >
            <el-form
              :model="mentor"
              :rules="mentorRules"
              inline
              class="mentor-form"
            >
              <el-form-item label="姓名" prop="name">
                <el-input v-model="mentor.name" placeholder="请输入姓名" />
              </el-form-item>
              <el-form-item label="职称" prop="title">
                <el-input v-model="mentor.title" placeholder="请输入职称" />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="danger"
                  size="small"
                  @click="removeMentor(index)"
                >
                  删除
                </el-button>
              </el-form-item>
            </el-form>
          </div>
        </div>
      </div>
    </div>
    
    <div class="form-actions">
      <el-button type="primary" @click="handleNext">下一步</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'next'])

const formRef = ref()
const organizationInfo = ref({})

const formData = reactive({
  projectName: props.modelValue.projectName || '',
  participants: props.modelValue.participants || [],
  mentors: props.modelValue.mentors || []
})

const rules = {
  projectName: [
    { required: true, message: '请输入参赛项目名称', trigger: 'blur' },
    { max: 100, message: '项目名称不能超过100字', trigger: 'blur' }
  ]
}

const participantRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  title: [{ required: true, message: '请输入职称', trigger: 'blur' }],
  department: [{ required: true, message: '请输入科室', trigger: 'blur' }]
}

const mentorRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  title: [{ required: true, message: '请输入职称', trigger: 'blur' }]
}

const addParticipant = () => {
  if (formData.participants.length < 10) {
    formData.participants.push({
      name: '',
      title: '',
      department: ''
    })
  }
}

const removeParticipant = (index) => {
  formData.participants.splice(index, 1)
}

const addMentor = () => {
  if (formData.mentors.length < 10) {
    formData.mentors.push({
      name: '',
      title: ''
    })
  }
}

const removeMentor = (index) => {
  formData.mentors.splice(index, 1)
}

const handleNext = async () => {
  try {
    await formRef.value.validate()
    
    // 验证参与人员
    if (formData.participants.length === 0) {
      ElMessage.error('请至少添加一名项目参与人员')
      return
    }
    
    for (let i = 0; i < formData.participants.length; i++) {
      const participant = formData.participants[i]
      if (!participant.name || !participant.title || !participant.department) {
        ElMessage.error(`请完善第${i + 1}个参与人员的信息`)
        return
      }
    }
    
    // 验证辅导员
    for (let i = 0; i < formData.mentors.length; i++) {
      const mentor = formData.mentors[i]
      if (!mentor.name || !mentor.title) {
        ElMessage.error(`请完善第${i + 1}个辅导员的信息`)
        return
      }
    }
    
    emit('update:modelValue', {
      organizationInfo: organizationInfo.value,
      ...formData
    })
    emit('next')
  } catch (error) {
    ElMessage.error('请完善表单信息')
  }
}

// 模拟获取机构信息
const fetchOrganizationInfo = async () => {
  // 这里应该调用API获取机构信息
  organizationInfo.value = {
    name: '示例医院',
    type: '三甲医院',
    address: '北京市朝阳区示例路123号',
    phone: '010-12345678'
  }
}

onMounted(() => {
  fetchOrganizationInfo()
})
</script>

<style scoped>
.basic-info-form {
  padding: 30px;
}

.form-section {
  margin-bottom: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #1890ff;
}

.org-info {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 6px;
}

.participants-section,
.mentors-section {
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

.participant-item,
.mentor-item {
  background: #fafafa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 15px;
}

.participant-form,
.mentor-form {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.form-actions {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #e8e8e8;
}
</style>