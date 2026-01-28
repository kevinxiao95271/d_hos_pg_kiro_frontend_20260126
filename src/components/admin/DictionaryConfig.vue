<template>
  <div class="dictionary-config">
    <div class="config-section">
      <h3>主体类型配置</h3>
      <DictionaryEditor
        v-model="subjectTypes"
        @save="saveConfig('subjectTypes', subjectTypes)"
      />
    </div>
    
    <div class="config-section">
      <h3>运用手法配置</h3>
      <DictionaryEditor
        v-model="methods"
        @save="saveConfig('methods', methods)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import DictionaryEditor from './DictionaryEditor.vue'

const subjectTypes = ref([])
const methods = ref([])

const saveConfig = async (type, data) => {
  try {
    // 调用API保存配置
    ElMessage.success('配置保存成功')
  } catch (error) {
    ElMessage.error('配置保存失败')
  }
}

const fetchConfig = async () => {
  try {
    // 获取配置数据
    subjectTypes.value = [
      { label: '病人陪护', value: 'patient_care' },
      { label: '时间效率', value: 'time_efficiency' }
    ]
    
    methods.value = [
      { label: '品管圈-问题解决', value: 'qcc_problem_solving' },
      { label: '品管圈-课题达成', value: 'qcc_topic_achievement' }
    ]
  } catch (error) {
    ElMessage.error('获取配置失败')
  }
}

onMounted(() => {
  fetchConfig()
})
</script>

<style scoped>
.dictionary-config {
  padding: 20px;
}

.config-section {
  margin-bottom: 30px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.config-section h3 {
  margin-bottom: 20px;
  color: #333;
}
</style>