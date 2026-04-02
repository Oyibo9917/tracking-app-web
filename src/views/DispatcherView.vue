<template>
  <div class="page">
    <AppHeader
      title="Dispatcher"
      :status="trip?.status"
      :user="auth.user"
      @logout="handleLogout"
    />

    <!-- Loading -->
    <div v-if="loading" class="center-state">
      <div class="spinner"></div>
    </div>

    <!-- No trip -->
    <div v-else-if="!trip" class="center-state">
      <p class="state-text">No active trip.</p>
      <router-link to="/create-trip" class="btn btn-primary">Create New Trip</router-link>
    </div>

    <!-- Completed -->
    <div v-else-if="trip.status === 'completed'" class="center-state">
      <div class="state-icon">✅</div>
      <p class="state-heading" style="color:#16a34a">Trip Completed</p>
      <p class="state-text">Driver has arrived at the destination.</p>
      <router-link to="/create-trip" class="btn btn-primary" @click="trip = null">Create New Trip</router-link>
    </div>

    <!-- Cancelled -->
    <div v-else-if="trip.status === 'cancelled'" class="center-state">
      <div class="state-icon">🚫</div>
      <p class="state-heading" style="color:#dc2626">Trip Cancelled</p>
      <p class="state-text">The trip was cancelled.</p>
      <router-link to="/create-trip" class="btn btn-primary" @click="trip = null">Create New Trip</router-link>
    </div>

    <!-- Active map view -->
    <div v-else class="map-layout">
      <div class="map-wrap">
        <MapComponent :destination="destination" :driver="driverLocation" />
        <div v-if="!driverLocation" class="waiting-overlay">
          <div class="spinner spinner-sm"></div>
          <span>Waiting for driver location...</span>
        </div>
      </div>
      <div class="sidebar">
        <div class="info-block">
          <p class="info-label">Destination</p>
          <p class="info-value">{{ trip.destination_address }}</p>
        </div>
        <div class="info-block">
          <p class="info-label">Driver</p>
          <p class="info-value">{{ trip.driver?.name || '—' }}</p>
        </div>
        <div class="info-block">
          <p class="info-label">Status</p>
          <span :class="['badge', `badge-${trip.status}`]">{{ trip.status }}</span>
        </div>
        <button class="btn btn-danger w-full" style="margin-top:auto" @click="showCancelModal = true">
          Cancel Trip
        </button>
      </div>
    </div>

    <!-- Cancel confirmation modal -->
    <ConfirmModal
      v-model="showCancelModal"
      icon="🚫"
      title="Cancel Trip"
      message="Are you sure you want to cancel this trip? The driver will be notified immediately."
      confirm-label="Yes, Cancel"
      cancel-label="Keep Trip"
      confirm-class="btn-danger"
      @confirm="doCancel"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import MapComponent from '../components/MapComponent.vue'
import ConfirmModal from '../components/ConfirmModal.vue'
import { useAuthStore } from '../stores/auth'
import { createEcho } from '../api/echo'
import api from '../api/axios'

const auth   = useAuthStore()
const router = useRouter()

const trip           = ref(null)
const driverLocation = ref(null)
const loading        = ref(true)
const showCancelModal = ref(false)
let echo             = null

const destination = computed(() =>
  trip.value ? { latitude: trip.value.destination_lat, longitude: trip.value.destination_lng, label: trip.value.destination_address } : null
)

onMounted(async () => {
  try {
    const { data } = await api.get('/trips/active')
    trip.value = data.data
    if (data.data?.current_lat) {
      driverLocation.value = { latitude: data.data.current_lat, longitude: data.data.current_lng }
    }
    subscribeToTrip()
  } catch (e) {
    if (e.response?.status !== 404) console.error(e)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => echo?.disconnect())

function subscribeToTrip() {
  if (!trip.value) return
  echo = createEcho()
  echo.channel(`trip.${trip.value.id}`)
    .listen('.location.updated', (p) => {
      driverLocation.value = { latitude: p.current_lat, longitude: p.current_lng }
      trip.value = { ...trip.value, status: p.status }
    })
    .listen('.trip.completed', (p) => {
      trip.value = { ...trip.value, status: p.status }
    })
    .listen('.trip.cancelled', (p) => {
      trip.value = { ...trip.value, status: p.status }
    })
}

async function confirmCancel() {
  showCancelModal.value = true
}

async function doCancel() {
  try {
    await api.patch(`/trips/${trip.value.id}/cancel`)
    trip.value = { ...trip.value, status: 'cancelled' }
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to cancel trip.')
  }
}

async function handleLogout() {
  echo?.disconnect()
  await auth.logout()
  router.replace('/login')
}
</script>

<style scoped>
.page         { height: 100vh; display: flex; flex-direction: column; }
.map-layout   { flex: 1; display: flex; min-height: 0; }
.map-wrap     { flex: 1; position: relative; }
.sidebar      { width: 280px; background: #fff; border-left: 1px solid #e5e7eb; padding: 20px; display: flex; flex-direction: column; gap: 16px; }
.info-block   {}
.info-label   { font-size: 12px; color: #9ca3af; margin-bottom: 2px; }
.info-value   { font-size: 15px; font-weight: 500; }
.center-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
.state-icon   { font-size: 52px; }
.state-heading{ font-size: 22px; font-weight: 700; }
.state-text   { color: #6b7280; font-size: 15px; }
.waiting-overlay { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); background: rgba(255,255,255,.9); border-radius: 8px; padding: 8px 16px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: #555; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
.spinner      { width: 36px; height: 36px; border: 3px solid #e5e7eb; border-top-color: #2563eb; border-radius: 50%; animation: spin .7s linear infinite; }
.spinner-sm   { width: 16px; height: 16px; border-width: 2px; }
@keyframes spin { to { transform: rotate(360deg); } }
.w-full       { width: 100%; }
</style>
