import request from './request'

// 管理员评审任务相关
export const getReviewTasks = (params) => {
  return request.get('/admin/review-tasks', { params })
}

export const assignReviewTask = (data) => {
  return request.post('/admin/review-tasks', data)
}

export const updateProjectGroup = (taskId, data) => {
  return request.put(`/admin/review-tasks/${taskId}/group`, data)
}

// 评审专家相关 - 使用正确的API路径
export const getMyReviewTasks = () => {
  return request.get('/expert/tasks')
}

export const getReviewDetail = (taskId) => {
  return request.get(`/expert/tasks/${taskId}/detail`)
}

export const confirmTask = (taskId) => {
  return request.post(`/expert/tasks/${taskId}/confirm`)
}

export const submitReviewAPI = (taskId, data) => {
  return request.post(`/expert/tasks/${taskId}/score`, data)
}