import request from './request'

// 项目报名
export const registerProject = (data) => {
  return request.post('/projects/register', data)
}

// 获取我的报名项目
export const getMyRegistrations = () => {
  return request.get('/projects/my')
}

// 获取报名详情
export const getRegistrationDetail = (id) => {
  return request.get(`/projects/${id}`)
}

// 更新报名信息
export const updateRegistration = (id, data) => {
  return request.put(`/projects/${id}`, data)
}