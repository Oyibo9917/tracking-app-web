import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/axios'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('auth_token') || null)
  const user  = ref(JSON.parse(localStorage.getItem('auth_user') || 'null'))

  const isLoggedIn    = computed(() => !!token.value)
  const isDispatcher  = computed(() => user.value?.role === 'dispatcher')
  const isDriver      = computed(() => user.value?.role === 'driver')

  function save(t, u) {
    token.value = t
    user.value  = u
    localStorage.setItem('auth_token', t)
    localStorage.setItem('auth_user', JSON.stringify(u))
  }

  function clear() {
    token.value = null
    user.value  = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  async function login(email, password) {
    const { data } = await api.post('/login', { email, password })
    save(data.data.token, data.data.user)
    return data.data.user
  }

  async function register(form) {
    const { data } = await api.post('/register', form)
    save(data.data.token, data.data.user)
    return data.data.user
  }

  async function logout() {
    try { await api.post('/logout') } catch (_) {}
    clear()
  }

  return { token, user, isLoggedIn, isDispatcher, isDriver, login, register, logout, save, clear }
})
