<template>
  <div ref="mapEl" class="map-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'

const props = defineProps({
  destination: { type: Object, default: null }, // { latitude, longitude, label }
  driver:      { type: Object, default: null }, // { latitude, longitude }
})

const mapEl       = ref(null)
let map           = null
let destMarker    = null
let driverMarker  = null

const redIcon = () => L.icon({
  iconUrl:    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl:  'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:   [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
})

const blueIcon = () => L.icon({
  iconUrl:    'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl:  'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize:   [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
})

onMounted(() => {
  map = L.map(mapEl.value).setView([5.8904, 5.6800], 13)

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap',
  }).addTo(map)

  if (props.destination) placeDestination(props.destination)
  if (props.driver)      placeDriver(props.driver)
})

onUnmounted(() => map?.remove())

watch(() => props.destination, (val) => { if (val) placeDestination(val) })
watch(() => props.driver, (val) => {
  if (!val) return
  placeDriver(val)
  fitBounds()
})

function placeDestination(d) {
  const latlng = [d.latitude, d.longitude]
  if (destMarker) destMarker.setLatLng(latlng)
  else destMarker = L.marker(latlng, { icon: redIcon() }).addTo(map).bindPopup(d.label || 'Destination')
  map.setView(latlng, 14)
}

function placeDriver(d) {
  const latlng = [d.latitude, d.longitude]
  if (driverMarker) driverMarker.setLatLng(latlng)
  else driverMarker = L.marker(latlng, { icon: blueIcon() }).addTo(map).bindPopup('Driver')
}

function fitBounds() {
  if (!destMarker || !driverMarker) return
  map.fitBounds([destMarker.getLatLng(), driverMarker.getLatLng()], { padding: [50, 50] })
}
</script>

<style scoped>
.map-container { height: 100%; width: 100%; min-height: 400px; }
</style>
