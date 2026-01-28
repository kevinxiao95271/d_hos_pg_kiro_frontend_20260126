import request from './request'

// 获取赛事列表
export const getCompetitions = (params) => {
  return request.get('/competitions/available')
}

// 获取赛事详情
export const getCompetitionDetail = (id) => {
  return request.get(`/competitions/${id}`)
}

// 创建赛事
export const createCompetition = (data) => {
  return request.post('/competitions', data)
}

// 更新赛事
export const updateCompetition = (id, data) => {
  return request.put(`/competitions/${id}`, data)
}

// 删除赛事
export const deleteCompetition = (id) => {
  return request.delete(`/competitions/${id}`)
}