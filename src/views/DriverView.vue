<template>
  <div class="page">
    <AppHeader
      :title="`Driver${simulating ? ' 🔁 Simulating' : ''}`"
      :status="trip?.status"
      :user="auth.user"
      @logout="handleLogout"
    />

    <!-- Loading -->
    <div v-if="loading" class="center-state">
      <div class="spinner"></div>
    </div>

    <!-- Waiting for trip -->
    <div v-else-if="!trip" class="center-state">
      <div class="spinner"></div>
      <p class="state-text">Waiting for trip assignment...</p>
    </div>

    <!-- Completed -->
    <div v-else-if="trip.status === 'completed'" class="center-state">
      <div class="state-icon">✅</div>
      <p class="state-heading" style="color:#16a34a">Trip Completed</p>
      <p class="state-text">You have arrived at your destination.</p>
    </div>

    <!-- Cancelled -->
    <div v-else-if="trip.status === 'cancelled'" class="center-state">
      <div class="state-icon">🚫</div>
      <p class="state-heading" style="color:#dc2626">Trip Cancelled</p>
      <p class="state-text">The dispatcher has cancelled this trip.</p>
    </div>

    <!-- Active map view -->
    <div v-else class="map-layout">
      <div class="map-wrap">
        <MapComponent :destination="destination" :driver="currentLocation" />
      </div>
      <div class="sidebar">
        <div class="info-block">
          <p class="info-label">Destination</p>
          <p class="info-value">{{ trip.destination_address }}</p>
        </div>
        <div class="info-block">
          <p class="info-label">Status</p>
          <span :class="['badge', `badge-${trip.status}`]">{{ trip.status }}</span>
        </div>
        <div v-if="sending" class="sending-row">
          <div class="spinner spinner-sm"></div>
          <span>Sending location...</span>
        </div>
        <a
          :href="`https://www.google.com/maps/dir/?api=1&destination=${trip.destination_lat},${trip.destination_lng}`"
          target="_blank"
          class="btn btn-success w-full"
          style="margin-top:auto;text-decoration:none"
        >
          Open in Google Maps
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import MapComponent from '../components/MapComponent.vue'
import { useAuthStore } from '../stores/auth'
import { createEcho } from '../api/echo'
import api from '../api/axios'

// Simulation config
const SIMULATE        = true
const SIMULATION_START = { latitude: 5.876893, longitude: 5.708794 }
const INTERVAL_MS     = 10000

const auth   = useAuthStore()
const router = useRouter()

const trip            = ref(null)
const currentLocation = ref(null)
const loading         = ref(true)
const sending         = ref(false)
const simulating      = ref(false)
let intervalId        = null
let echoAssign        = null
let echoTrip          = null

const destination = computed(() =>
  trip.value ? { latitude: trip.value.destination_lat, longitude: trip.value.destination_lng, label: trip.value.destination_address } : null
)

onMounted(async () => {
  try {
    const { data } = await api.get('/trips/active')
    trip.value = data.data
    startLocationLoop()
  } catch (e) {
    if (e.response?.status === 404) listenForAssignment()
    else console.error(e)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  clearInterval(intervalId)
  echoAssign?.disconnect()
  echoTrip?.disconnect()
})

function listenForAssignment() {
  echoAssign = createEcho()
  echoAssign.channel(`driver.${auth.user.id}`)
    .listen('.trip.assigned', async (payload) => {
      const { data } = await api.get(`/trips/${payload.trip_id}`)
      trip.value = data.data
      echoAssign.disconnect()
      startLocationLoop()
      listenForCancellation()
    })
}

function listenForCancellation() {
  if (!trip.value) return
  echoTrip = createEcho()
  echoTrip.channel(`trip.${trip.value.id}`)
    .listen('.trip.cancelled', (p) => {
      clearInterval(intervalId)
      trip.value = { ...trip.value, status: p.status }
    })
}

function buildRoute(start, end, steps = 20) {
  const pts = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    pts.push({ latitude: start.latitude + (end.latitude - start.latitude) * t, longitude: start.longitude + (end.longitude - start.longitude) * t })
  }
  return pts
}

function startLocationLoop() {
  if (!trip.value) return
  listenForCancellation()

  if (SIMULATE) {
    simulating.value = true
    const dest  = { latitude: trip.value.destination_lat, longitude: trip.value.destination_lng }
    const route = buildRoute(SIMULATION_START, dest, 20)
    let step    = 0

    const tick = async () => {
      const point = route[step]
      currentLocation.value = point
      sending.value = true
      try {
        await api.patch(`/trips/${trip.value.id}/location`, { current_lat: point.latitude, current_lng: point.longitude })
      } catch (e) { console.warn('Location update failed', e.message) }
      finally { sending.value = false }

      if (step >= route.length - 1) {
        clearInterval(intervalId)
        try {
          await api.patch(`/trips/${trip.value.id}/complete`)
          trip.value = { ...trip.value, status: 'completed' }
        } catch (_) {}
      } else {
        step++
      }
    }

    tick()
    intervalId = setInterval(tick, INTERVAL_MS)
  }
}

async function handleLogout() {
  clearInterval(intervalId)
  echoAssign?.disconnect()
  echoTrip?.disconnect()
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
.sending-row  { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #555; }
.spinner      { width: 36px; height: 36px; border: 3px solid #e5e7eb; border-top-color: #2563eb; border-radius: 50%; animation: spin .7s linear infinite; }
.spinner-sm   { width: 16px; height: 16px; border-width: 2px; }
@keyframes spin { to { transform: rotate(360deg); } }
.w-full       { width: 100%; }
</style>
