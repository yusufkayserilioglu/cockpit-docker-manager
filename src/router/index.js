import { createRouter, createWebHistory } from 'vue-router'
import ContainerManager from '@/views/ContainerManager.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    redirect: '/containers'
  },
  {
    path: '/containers',
    name: 'ContainerManager',
    component: ContainerManager,
    meta: {
      title: 'Docker Container ve Image Yönetimi',
      description: 'Cockpit.js entegrasyonu ile gerçek zamanlı Docker yönetimi'
    }
  },
  {
    path: '/containers/:id',
    name: 'ContainerDetail',
    component: ContainerManager,
    meta: {
      title: 'Container Detayları'
    }
  },
  {
    path: '/images',
    name: 'ImageManager',
    component: ContainerManager,
    meta: {
      title: 'Docker Image Yönetimi'
    }
  },
  // 404 fallback
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/containers'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Global navigation guards
router.beforeEach((to, from, next) => {
  // Set page title
  if (to.meta.title) {
    document.title = `${to.meta.title} - Docker Manager`
  }
  next()
})

export default router