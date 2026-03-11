import type { RouteRecordRaw } from 'vue-router'

export const pcProtectedRoutes: RouteRecordRaw[] = [
  {
    path: 'dashboard',
    name: 'PcDashboard',
    component: () => import('@/views/pc/Dashboard.vue'),
    meta: {
      title: '仪表盘',
      icon: 'i-carbon-dashboard',
      breadcrumb: true,
      closable: true,
      affix: true,
    },
  },
  {
    path: 'term',
    name: 'PcTerm',
    component: () => import('@/views/pc/Term.vue'),
    meta: {
      title: '学期管理',
      icon: 'i-carbon-calendar',
      breadcrumb: true,
      closable: true,
    },
  },
  {
    path: 'test-results',
    name: 'PcTestResults',
    component: () => import('@/views/pc/TestResult.vue'),
    meta: {
      title: '测试结果',
      icon: 'i-carbon-document',
      breadcrumb: true,
      closable: true,
    },
  },
  {
    path: 'test-items',
    name: 'PcTestItems',
    component: () => import('@/views/pc/TestItem.vue'),
    meta: {
      title: '测试项目',
      icon: 'i-carbon-task',
      breadcrumb: true,
      closable: true,
    },
  },
  {
    path: 'class',
    name: 'PcClass',
    component: () => import('@/views/pc/Class.vue'),
    meta: {
      title: '班级管理',
      icon: 'i-carbon-group',
      breadcrumb: true,
      closable: true,
    },
  },
]

export const pcSystemRoutes: RouteRecordRaw[] = [
  {
    path: 'system',
    name: 'PcSystem',
    redirect: '/pc/system/user',
    meta: {
      title: '系统管理',
      icon: 'i-carbon-settings',
      breadcrumb: true,
    },
    children: [
      {
        path: 'user',
        name: 'PcSystemUser',
        component: () => import('@/views/pc/system/User.vue'),
        meta: {
          title: '用户管理',
          icon: 'i-carbon-user-multiple',
          breadcrumb: true,
          closable: true,
          permissions: ['user:read'],
        },
      },
      {
        path: 'role',
        name: 'PcSystemRole',
        component: () => import('@/views/pc/system/Role.vue'),
        meta: {
          title: '角色管理',
          icon: 'i-carbon-user-role',
          breadcrumb: true,
          closable: true,
          permissions: ['role:read'],
        },
      },
      {
        path: 'department',
        name: 'PcSystemDepartment',
        component: () => import('@/views/pc/system/Department.vue'),
        meta: {
          title: '部门管理',
          icon: 'i-carbon-building',
          breadcrumb: true,
          closable: true,
          permissions: ['department:read'],
        },
      },
      {
        path: 'audit-log',
        name: 'PcSystemAuditLog',
        component: () => import('@/views/pc/system/AuditLog.vue'),
        meta: {
          title: '审计日志',
          icon: 'i-carbon-document-attachment',
          breadcrumb: true,
          closable: true,
          permissions: ['audit-log:read'],
        },
      },
      {
        path: 'settings',
        name: 'PcSystemSettings',
        component: () => import('@/views/pc/Settings.vue'),
        meta: {
          title: '系统设置',
          icon: 'i-carbon-settings-adjust',
          breadcrumb: true,
          closable: true,
        },
      },
    ],
  },
]

export const mobileProtectedRoutes: RouteRecordRaw[] = [
  {
    path: 'dashboard',
    name: 'MobileDashboard',
    component: () => import('@/views/mobile/Dashboard.vue'),
    meta: {
      title: '首页',
      icon: 'i-carbon-home',
      requiresAuth: true,
    },
  },
  {
    path: 'term',
    name: 'MobileTerm',
    component: () => import('@/views/mobile/Term.vue'),
    meta: {
      title: '学期管理',
      icon: 'i-carbon-calendar',
      requiresAuth: true,
    },
  },
  {
    path: 'test-results',
    name: 'MobileTestResults',
    component: () => import('@/views/mobile/TestResult.vue'),
    meta: {
      title: '测试成绩',
      icon: 'i-carbon-document',
      requiresAuth: true,
    },
  },
  {
    path: 'test-items',
    name: 'MobileTestItems',
    component: () => import('@/views/mobile/TestItem.vue'),
    meta: {
      title: '测试项目',
      icon: 'i-carbon-task',
      requiresAuth: true,
    },
  },
  {
    path: 'class',
    name: 'MobileClass',
    component: () => import('@/views/mobile/Class.vue'),
    meta: {
      title: '班级管理',
      icon: 'i-carbon-group',
      requiresAuth: true,
    },
  },
  {
    path: 'profile',
    name: 'MobileProfile',
    component: () => import('@/views/mobile/Profile.vue'),
    meta: {
      title: '个人中心',
      icon: 'i-carbon-user',
      requiresAuth: true,
    },
  },
]
