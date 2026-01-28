import request from './request'

// 管理员项目管理相关API
export const getAdminProjects = (competitionId, params = {}) => {
  return request.get('/admin/projects', { 
    params: { 
      competitionId,
      ...params 
    } 
  })
}

export const updateProjectGroup = (projectId, data) => {
  return request.put(`/admin/projects/${projectId}/group`, data)
}

// 评审任务管理
export const getReviewTasks = (competitionId, params = {}) => {
  return request.get('/admin/review-tasks', { 
    params: { 
      competitionId,
      ...params 
    } 
  })
}

export const assignReviewTask = (data) => {
  return request.post('/admin/review-tasks', data)
}

export const updateReviewTaskGroup = (taskId, data) => {
  return request.put(`/admin/review-tasks/${taskId}/group`, data)
}

// 评分情况查询
export const getReviewScores = (competitionId, params = {}) => {
  return request.get('/admin/review-scores', { 
    params: { 
      competitionId,
      ...params 
    } 
  })
}

// 入围管理
export const getAdvancementCandidates = (competitionId, params = {}) => {
  return request.get(`/admin/competitions/${competitionId}/advancement-candidates`, { 
    params: { 
      ...params 
    } 
  })
}

export const getAdvancedProjects = (competitionId, params = {}) => {
  return request.get(`/admin/competitions/${competitionId}/advancement`, { 
    params: { 
      ...params 
    } 
  })
}

export const publishAdvancement = (competitionId) => {
  return request.post(`/admin/competitions/${competitionId}/publish-advancement`)
}

export const adjustAdvancement = (competitionId, data) => {
  return request.post(`/admin/competitions/${competitionId}/adjustment`, data)
}

// 面谈分组
export const getInterviewGroups = (competitionId, params = {}) => {
  return request.get('/admin/interview-groups', { 
    params: { 
      competitionId,
      ...params 
    } 
  })
}

export const updateInterviewGroup = (projectId, data) => {
  return request.put(`/admin/projects/${projectId}/interview-group`, data)
}

// 决赛分组
export const getFinalGroups = (competitionId, params = {}) => {
  return request.get('/admin/final-groups', { 
    params: { 
      competitionId,
      ...params 
    } 
  })
}

export const updateFinalGroup = (projectId, data) => {
  return request.put(`/admin/projects/${projectId}/final-group`, data)
}