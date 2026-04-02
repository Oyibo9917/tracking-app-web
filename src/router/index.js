import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/',         redirect: '/login' },
  { path: '/login',    component: () => import('../views/LoginView.vue'),      meta: { guest: true } },
  { path: '/register', component: () => import('../views/RegisterView.vue'),   meta: { guest: true } },
  { path: '/dispatcher', component: () => import('../views/DispatcherView.vue'), meta: { auth: true, role: 'dispatcher' } },
  { path: '/driver',     component: () => import('../views/DriverView.vue'),     meta: { auth: true, role: 'driver' } },
  { path: '/create-trip', component: () => import('../views/CreateTripView.vue'), meta: { auth: true, role: 'dispatcher' } },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.auth && !auth.isLoggedIn) return '/login'
  if (to.meta.guest && auth.isLoggedIn) {
    return auth.isDispatcher ? '/dispatcher' : '/driver'
  }
  if (to.meta.role && auth.user?.role !== to.meta.role) {
    return auth.isDispatcher ? '/dispatcher' : '/driver'
  }
})

export default router
