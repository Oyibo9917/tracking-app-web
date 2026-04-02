<template>
  <div class="auth-wrap">
    <div class="card" style="width:100%;max-width:480px">
      <h2 style="font-size:22px;font-weight:700;margin-bottom:24px">New Trip</h2>

      <!-- Location locked -->
      <div class="form-group">
        <label>Location</label>
        <input value="Sapele, Delta State" disabled style="background:#f3f4f6;color:#6b7280" />
      </div>

      <!-- Driver dropdown -->
      <div class="form-group">
        <label>Driver</label>
        <select v-model="selectedDriverId" :disabled="driversLoading">
          <option value="" disabled>{{ driversLoading ? 'Loading...' : 'Select a driver' }}</option>
          <option v-for="d in drivers" :key="d.id" :value="d.id">{{ d.name }} ({{ d.email }})</option>
        </select>
      </div>

      <!-- Destination search -->
      <div class="form-group" style="position:relative">
        <label>Destination</label>
        <input v-model="locationSearch" @input="onSearch" placeholder="Search location in Sapele..." autocomplete="off" />
        <ul v-if="results.length" class="suggestions">
          <li v-for="loc in results" :key="loc.name" @click="selectLocation(loc)">{{ loc.name }}</li>
        </ul>
      </div>
      <p v-if="selectedLocation" class="coords-hint">{{ selectedLocation.lat.toFixed(4) }}, {{ selectedLocation.lng.toFixed(4) }}</p>

      <p v-if="error" class="error-msg">{{ error }}</p>

      <button class="btn btn-primary w-full" :disabled="submitting" @click="submit">
        {{ submitting ? 'Creating...' : 'Set Destination & Start Trip' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api/axios'

const LOCATIONS = [
  { name: 'Sapele Town Centre',      lat: 5.8904, lng: 5.6800 },
  { name: 'Sapele Market',           lat: 5.8950, lng: 5.6783 },
  { name: 'Sapele Port',             lat: 5.8833, lng: 5.6667 },
  { name: 'Okirigwe',                lat: 5.9000, lng: 5.6900 },
  { name: 'Okumagba Layout',         lat: 5.8870, lng: 5.6850 },
  { name: 'GRA Sapele',              lat: 5.8950, lng: 5.6950 },
  { name: 'Sapele Road Junction',    lat: 5.8800, lng: 5.6750 },
  { name: 'Amukpe',                  lat: 5.9100, lng: 5.6700 },
  { name: 'Sapele Bridge',           lat: 5.8883, lng: 5.6733 },
  { name: 'Deco Road',               lat: 5.8860, lng: 5.6760 },
  { name: 'Sapele General Hospital', lat: 5.8920, lng: 5.6810 },
  { name: 'Sapele Polytechnic',      lat: 5.9020, lng: 5.6880 },
  { name: 'Ogorode',                 lat: 5.8780, lng: 5.6820 },
  { name: 'Sapele Waterside',        lat: 5.8840, lng: 5.6700 },
  { name: 'Elume',                   lat: 5.8650, lng: 5.6750 },
]

const router = useRouter()

const drivers        = ref([])
const driversLoading = ref(true)
const selectedDriverId = ref('')
const locationSearch = ref('')
const results        = ref([])
const selectedLocation = ref(null)
const submitting     = ref(false)
const error          = ref('')

onMounted(async () => {
  try {
    const { data } = await api.get('/drivers')
    drivers.value = data.data
  } finally {
    driversLoading.value = false
  }
})

function onSearch() {
  selectedLocation.value = null
  const q = locationSearch.value.toLowerCase()
  results.value = q.length < 2 ? [] : LOCATIONS.filter(l => l.name.toLowerCase().includes(q))
}

function selectLocation(loc) {
  selectedLocation.value = loc
  locationSearch.value   = loc.name
  results.value          = []
}

async function submit() {
  error.value = ''
  if (!selectedDriverId.value) { error.value = 'Please select a driver.'; return }
  if (!selectedLocation.value) { error.value = 'Please select a destination.'; return }

  submitting.value = true
  try {
    await api.post('/trips', {
      driver_id:           selectedDriverId.value,
      destination_lat:     selectedLocation.value.lat,
      destination_lng:     selectedLocation.value.lng,
      destination_address: selectedLocation.value.name + ', Sapele',
    })
    router.replace('/dispatcher')
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to create trip.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.auth-wrap    { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
.suggestions  { position: absolute; top: 100%; left: 0; right: 0; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; list-style: none; z-index: 10; max-height: 200px; overflow-y: auto; }
.suggestions li { padding: 10px 12px; cursor: pointer; font-size: 14px; }
.suggestions li:hover { background: #f3f4f6; }
.coords-hint  { font-size: 12px; color: #9ca3af; margin: -8px 0 16px 2px; }
.error-msg    { color: #dc2626; font-size: 13px; margin-bottom: 12px; }
.w-full       { width: 100%; }
</style>
