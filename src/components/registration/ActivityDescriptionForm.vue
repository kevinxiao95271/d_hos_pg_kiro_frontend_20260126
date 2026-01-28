<template>
  <div class="activity-description-form">
    <div class="form-section">
      <h3 class="section-title">活动说明</h3>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="150px"
      >
        <el-form-item label="活动主题" prop="theme">
          <el-input
            v-model="formData.theme"
            placeholder="请输入活动主题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="关键词" prop="keywords">
          <el-input
            v-model="formData.keywords"
            placeholder="请输入关键词"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="主体类型" prop="subjectType">
          <el-select
            v-model="formData.subjectType"
            placeholder="请选择主体类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in subjectTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="运用手法" prop="method">
          <el-select
            v-model="formData.method"
            placeholder="请选择运用手法"
            style="width: 100%"
          >
            <el-option
              v-for="item in methods"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="改善就医感受" prop="improvementAspect">
          <el-select
            v-model="formData.improvementAspect"
            placeholder="请选择改善就医感受方面"
            style="width: 100%"
          >
            <el-option
              v-for="item in improvementAspects"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="医疗质量安全相关主题" prop="qualitySafetyTopic">
          <el-select
            v-model="formData.qualitySafetyTopic"
            placeholder="请选择医疗质量安全相关主题"
            style="width: 100%"
          >
            <el-option
              v-for="item in qualitySafetyTopics"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item
          v-if="formData.qualitySafetyTopic === 'other'"
          label="其他主题"
          prop="otherTopic"
        >
          <el-input
            v-model="formData.otherTopic"
            placeholder="请输入其他主题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="平均工作年薪" prop="averageSalary">
          <el-input-number
            v-model="formData.averageSalary"
            :min="0"
            :max="9999999"
            placeholder="请输入平均工作年薪"
            style="width: 100%"
          />
          <span style="margin-left: 10px; color: #666;">元</span>
        </el-form-item>
        
        <el-form-item label="平均年龄" prop="averageAge">
          <el-input-number
            v-model="formData.averageAge"
            :min="18"
            :max="100"
            placeholder="请输入平均年龄"
            style="width: 100%"
          />
          <span style="margin-left: 10px; color: #666;">岁</span>
        </el-form-item>
      </el-form>
    </div>
    
    <div class="form-actions">
      <el-button @click="handlePrev">上一步</el-button>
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

const emit = defineEmits(['update:modelValue', 'next', 'prev'])

const formRef = ref()

const formData = reactive({
  theme: props.modelValue.theme || '',
  keywords: props.modelValue.keywords || '',
  subjectType: props.modelValue.subjectType || '',
  method: props.modelValue.method || '',
  improvementAspect: props.modelValue.improvementAspect || '',
  qualitySafetyTopic: props.modelValue.qualitySafetyTopic || '',
  otherTopic: props.modelValue.otherTopic || '',
  averageSalary: props.modelValue.averageSalary || null,
  averageAge: props.modelValue.averageAge || null
})

const rules = {
  theme: [
    { required: true, message: '请输入活动主题', trigger: 'blur' }
  ],
  keywords: [
    { required: true, message: '请输入关键词', trigger: 'blur' }
  ],
  subjectType: [
    { required: true, message: '请选择主体类型', trigger: 'change' }
  ],
  method: [
    { required: true, message: '请选择运用手法', trigger: 'change' }
  ],
  improvementAspect: [
    { required: true, message: '请选择改善就医感受方面', trigger: 'change' }
  ],
  qualitySafetyTopic: [
    { required: true, message: '请选择医疗质量安全相关主题', trigger: 'change' }
  ],
  otherTopic: [
    { required: true, message: '请输入其他主题', trigger: 'blur' }
  ],
  averageSalary: [
    { required: true, message: '请输入平均工作年薪', trigger: 'blur' }
  ],
  averageAge: [
    { required: true, message: '请输入平均年龄', trigger: 'blur' }
  ]
}

// 这些选项应该从后台配置获取
const subjectTypes = ref([
  { label: '病人陪护', value: 'patient_care' },
  { label: '时间效率', value: 'time_efficiency' },
  { label: '病例质量', value: 'case_quality' },
  { label: '成本效率', value: 'cost_efficiency' },
  { label: '满意度', value: 'satisfaction' },
  { label: '教育训练', value: 'education_training' },
  { label: '质量安全', value: 'quality_safety' },
  { label: '流程改进', value: 'process_improvement' }
])

const methods = ref([
  { label: '品管圈-问题解决', value: 'qcc_problem_solving' },
  { label: '品管圈-课题达成', value: 'qcc_topic_achievement' },
  { label: '专案改进', value: 'project_improvement' },
  { label: '平衡记分卡', value: 'balanced_scorecard' },
  { label: '根本原因分析', value: 'root_cause_analysis' },
  { label: '失效模式与效应分析', value: 'fmea' },
  { label: '标杆学习', value: 'benchmarking' },
  { label: 'QFD', value: 'qfd' },
  { label: '品质报告卡', value: 'quality_report_card' },
  { label: '六西格玛管理', value: 'six_sigma' },
  { label: '循证医学', value: 'evidence_based_medicine' }
])

const improvementAspects = ref([
  { label: '预约诊疗服务更加便捷', value: 'appointment_convenience' },
  { label: '门诊就诊更加优化', value: 'outpatient_optimization' },
  { label: '患者住院体验更加舒适', value: 'inpatient_comfort' },
  { label: '院后医疗服务更加连续', value: 'post_hospital_continuity' },
  { label: '院前院内衔接更加高效', value: 'pre_inpatient_efficiency' },
  { label: '舒心就医环境更加温馨', value: 'comfortable_environment' },
  { label: '互联网诊疗更加便捷', value: 'internet_medical_convenience' },
  { label: '其他(非相关主题)', value: 'other_non_related' }
])

const qualitySafetyTopics = ref([
  { label: '提高急性ST段抬高型心肌梗死再灌注治疗率', value: 'stemi_reperfusion' },
  { label: '提高急性脑梗死再灌注治疗率', value: 'stroke_reperfusion' },
  { label: '提高肿瘤治疗前临床TNM分期评估率', value: 'tumor_tnm_staging' },
  { label: '提高住院患者抗菌药物治疗前病理学送检率', value: 'antibiotic_pathology' },
  { label: '降低住院患者围手术期死亡率', value: 'perioperative_mortality' }
])

const handlePrev = () => {
  emit('prev')
}

const handleNext = async () => {
  try {
    await formRef.value.validate()
    
    emit('update:modelValue', { ...formData })
    emit('next')
  } catch (error) {
    ElMessage.error('请完善表单信息')
  }
}

// 模拟从后台获取配置数据
const fetchConfigData = async () => {
  // 这里应该调用API获取配置数据
  // 暂时使用静态数据
}

onMounted(() => {
  fetchConfigData()
})
</script>

<style scoped>
.activity-description-form {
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

.form-actions {
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid #e8e8e8;
}

.form-actions .el-button {
  margin: 0 10px;
}
</style>