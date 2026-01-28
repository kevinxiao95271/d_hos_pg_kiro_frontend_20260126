import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/api-test',
    name: 'ApiTest',
    component: () => import('@/views/ApiTest.vue')
  },
  // 参赛者路由
  {
    path: '/participant',
    component: () => import('@/layouts/ParticipantLayout.vue'),
    meta: { requiresAuth: true, role: 'participant' },
    children: [
      {
        path: '',
        redirect: '/participant/competitions'
      },
      {
        path: 'competitions',
        name: 'ParticipantCompetitions',
        component: () => import('@/views/participant/CompetitionList.vue')
      },
      {
        path: 'competition/:id',
        name: 'ParticipantCompetitionDetail',
        component: () => import('@/views/participant/CompetitionDetail.vue')
      },
      {
        path: 'registration/:id',
        name: 'Registration',
        component: () => import('@/views/participant/Registration.vue')
      }
    ]
  },
  // 评审专家路由
  {
    path: '/reviewer',
    component: () => import('@/layouts/ReviewerLayout.vue'),
    meta: { requiresAuth: true, role: ['reviewer', 'expert'] },  // 支持两种角色名称
    children: [
      {
        path: '',
        redirect: '/reviewer/tasks'
      },
      {
        path: 'tasks',
        name: 'ReviewerTasks',
        component: () => import('@/views/reviewer/TaskList.vue')
      },
      {
        path: 'review/:id',
        name: 'Review',
        component: () => import('@/views/reviewer/Review.vue')
      }
    ]
  },
  // 组委会路由
  {
    path: '/organizer',
    component: () => import('@/layouts/OrganizerLayout.vue'),
    meta: { requiresAuth: true, role: 'organizer' },
    children: [
      {
        path: '',
        redirect: '/organizer/competitions'
      },
      {
        path: 'competitions',
        name: 'OrganizerCompetitions',
        component: () => import('@/views/organizer/CompetitionList.vue')
      },
      {
        path: 'competition/create',
        name: 'CreateCompetition',
        component: () => import('@/views/organizer/CreateCompetition.vue')
      },
      {
        path: 'competition/:id',
        name: 'OrganizerCompetitionDetail',
        component: () => import('@/views/organizer/CompetitionDetail.vue')
      }
    ]
  },
  // 管理员路由
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: '',
        redirect: '/admin/competitions'
      },
      {
        path: 'competitions',
        name: 'AdminCompetitions',
        component: () => import('@/views/admin/CompetitionList.vue')
      },
      {
        path: 'config',
        name: 'SystemConfig',
        component: () => import('@/views/admin/SystemConfig.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  console.log('路由守卫 - 目标路由:', to.path)
  console.log('路由守卫 - 用户角色:', authStore.userRole)
  console.log('路由守卫 - 是否登录:', authStore.isLoggedIn)
  
  if (to.meta.requiresAuth) {
    if (!authStore.token) {
      console.log('路由守卫 - 未登录，跳转到登录页')
      next('/login')
      return
    }
    
    if (to.meta.role) {
      // 支持单个角色或角色数组
      const allowedRoles = Array.isArray(to.meta.role) ? to.meta.role : [to.meta.role]
      const userRole = authStore.userRole
      
      if (!allowedRoles.includes(userRole)) {
        console.log('路由守卫 - 角色不匹配，当前角色:', userRole, '允许角色:', allowedRoles)
        // 根据用户角色重定向到对应页面
        const roleRoutes = {
          'participant': '/participant',
          'reviewer': '/reviewer',
          'expert': '/reviewer',  // 后端返回的是 expert，映射到 reviewer 路由
          'organizer': '/organizer',
          'admin': '/admin'
        }
        const redirectRoute = roleRoutes[userRole] || '/login'
        console.log('路由守卫 - 重定向到:', redirectRoute)
        next(redirectRoute)
        return
      }
    }
  }
  
  console.log('路由守卫 - 允许访问')
  next()
})

export default router