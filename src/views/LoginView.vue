<template>
  <div class="auth-wrap">
    <div class="card auth-card">
      <h1 class="auth-title">Tracking App</h1>
      <p class="auth-sub">Sign in to your account</p>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input v-model="form.password" type="password" placeholder="••••••••" required />
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
        <button class="btn btn-primary w-full" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <p class="auth-link">
        Don't have an account?
        <router-link to="/register">Register</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth   = useAuthStore()
const router = useRouter()

const form    = ref({ email: '', password: '' })
const loading = ref(false)
const error   = ref('')

async function submit() {
  error.value   = ''
  loading.value = true
  try {
    const user = await auth.login(form.value.email, form.value.password)
    router.replace(user.role === 'dispatcher' ? '/dispatcher' : '/driver')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login failed.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap  { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
.auth-card  { width: 100%; max-width: 400px; }
.auth-title { font-size: 26px; font-weight: 700; text-align: center; margin-bottom: 4px; }
.auth-sub   { text-align: center; color: #6b7280; margin-bottom: 28px; font-size: 14px; }
.auth-link  { text-align: center; margin-top: 20px; font-size: 14px; color: #6b7280; }
.auth-link a { color: #2563eb; font-weight: 600; text-decoration: none; }
.error-msg  { color: #dc2626; font-size: 13px; margin-bottom: 12px; }
.w-full     { width: 100%; }
</style>
