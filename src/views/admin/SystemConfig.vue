<template>
  <div class="system-config">
    <div class="page-header">
      <h2>系统配置</h2>
      <p>管理系统字典配置和其他配置项</p>
    </div>
    
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="字典配置" name="dictionary">
        <DictionaryConfig />
      </el-tab-pane>
      
      <el-tab-pane label="系统设置" name="settings">
        <SystemSettings />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import DictionaryConfig from '@/components/admin/DictionaryConfig.vue'
import SystemSettings from '@/components/admin/SystemSettings.vue'

const activeTab = ref('dictionary')
</script>

<style scoped>
.system-config {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h2 {
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 14px;
}
</style>