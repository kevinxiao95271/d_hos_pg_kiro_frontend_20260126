<template>
  <div class="system-settings">
    <el-form :model="settings" label-width="150px">
      <el-form-item label="入围分值阈值">
        <el-input-number
          v-model="settings.qualificationThreshold"
          :min="0"
          :max="100"
        />
        <span style="margin-left: 10px; color: #666;">分</span>
      </el-form-item>
      
      <el-form-item label="基层组分组数">
        <el-input-number
          v-model="settings.primaryGroupCount"
          :min="1"
          :max="10"
        />
      </el-form-item>
      
      <el-form-item label="综合组分组数">
        <el-input-number
          v-model="settings.comprehensiveGroupCount"
          :min="1"
          :max="10"
        />
      </el-form-item>
      
      <el-form-item>
        <el-button type="primary" @click="saveSettings">保存设置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const settings = ref({
  qualificationThreshold: 80,
  primaryGroupCount: 3,
  comprehensiveGroupCount: 2
})

const saveSettings = async () => {
  try {
    // 调用API保存设置
    ElMessage.success('设置保存成功')
  } catch (error) {
    ElMessage.error('设置保存失败')
  }
}

const fetchSettings = async () => {
  try {
    // 获取系统设置
  } catch (error) {
    ElMessage.error('获取设置失败')
  }
}

onMounted(() => {
  fetchSettings()
})
</script>

<style scoped>
.system-settings {
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>