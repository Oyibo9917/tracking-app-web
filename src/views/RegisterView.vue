<template>
  <div class="auth-wrap">
    <div class="card auth-card">
      <h1 class="auth-title">Create Account</h1>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label>Full Name</label>
          <input v-model="form.name" type="text" placeholder="John Doe" required />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input v-model="form.password" type="password" placeholder="••••••••" required />
        </div>
        <div class="form-group">
          <label>Confirm Password</label>
          <input v-model="form.password_confirmation" type="password" placeholder="••••••••" required />
        </div>
        <div class="form-group">
          <label>Role</label>
          <div class="role-row">
            <button type="button" :class="['role-btn', form.role === 'driver' && 'active']" @click="form.role = 'driver'">Driver</button>
            <button type="button" :class="['role-btn', form.role === 'dispatcher' && 'active']" @click="form.role = 'dispatcher'">Dispatcher</button>
          </div>
        </div>
        <p v-if="error" class="error-msg">{{ error }}</p>
        <button class="btn btn-primary w-full" :disabled="loading">
          {{ loading ? 'Creating account...' : 'Register' }}
        </button>
      </form>

      <p class="auth-link">
        Already have an account?
        <router-link to="/login">Sign in</router-link>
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

const form = ref({ name: '', email: '', password: '', password_confirmation: '', role: 'driver' })
const loading = ref(false)
const error   = ref('')

async function submit() {
  error.value   = ''
  loading.value = true
  try {
    const user = await auth.register(form.value)
    router.replace(user.role === 'dispatcher' ? '/dispatcher' : '/driver')
  } catch (e) {
    const errors = e.response?.data?.errors
    error.value = errors
      ? Object.values(errors).flat().join(' ')
      : e.response?.data?.message || 'Registration failed.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap  { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
.auth-card  { width: 100%; max-width: 420px; }
.auth-title { font-size: 26px; font-weight: 700; text-align: center; margin-bottom: 28px; }
.auth-link  { text-align: center; margin-top: 20px; font-size: 14px; color: #6b7280; }
.auth-link a { color: #2563eb; font-weight: 600; text-decoration: none; }
.error-msg  { color: #dc2626; font-size: 13px; margin-bottom: 12px; }
.w-full     { width: 100%; }
.role-row   { display: flex; gap: 12px; }
.role-btn   { flex: 1; padding: 10px; border-radius: 8px; border: 1.5px solid #d1d5db; background: #fff; font-weight: 600; cursor: pointer; font-size: 14px; color: #555; }
.role-btn.active { background: #2563eb; border-color: #2563eb; color: #fff; }
</style>
