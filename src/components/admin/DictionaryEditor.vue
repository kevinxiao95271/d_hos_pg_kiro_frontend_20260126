<template>
  <div class="dictionary-editor">
    <div class="editor-header">
      <el-button type="primary" @click="addItem">添加项目</el-button>
      <el-button type="success" @click="save">保存配置</el-button>
    </div>
    
    <div class="editor-content">
      <div
        v-for="(item, index) in items"
        :key="index"
        class="editor-item"
      >
        <el-input
          v-model="item.label"
          placeholder="显示名称"
          style="margin-right: 10px;"
        />
        <el-input
          v-model="item.value"
          placeholder="值"
          style="margin-right: 10px;"
        />
        <el-button type="danger" @click="removeItem(index)">删除</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'save'])

const items = ref([...props.modelValue])

watch(() => props.modelValue, (newValue) => {
  items.value = [...newValue]
}, { deep: true })

const addItem = () => {
  items.value.push({ label: '', value: '' })
}

const removeItem = (index) => {
  items.value.splice(index, 1)
}

const save = () => {
  emit('update:modelValue', items.value)
  emit('save', items.value)
}
</script>

<style scoped>
.dictionary-editor {
  width: 100%;
}

.editor-header {
  margin-bottom: 20px;
}

.editor-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
</style>