import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

window.Pusher = Pusher

export function createEcho() {
  const token = localStorage.getItem('auth_token')

  // ── Reverb (self-hosted) ────────────────────────────────────────────────
  const reverbConfig = {
    wsHost:            import.meta.env.VITE_REVERB_HOST || '127.0.0.1',
    wsPort:            Number(import.meta.env.VITE_REVERB_PORT || 8080),
    wssPort:           Number(import.meta.env.VITE_REVERB_PORT || 8080),
    forceTLS:          false,
    enabledTransports: ['ws'],
    disableStats:      true,
  }

  // ── Pusher cloud (commented out — swap back if needed) ─────────────────
  // const pusherConfig = {
  //   cluster:           import.meta.env.VITE_PUSHER_CLUSTER || 'mt1',
  //   forceTLS:          true,
  //   enabledTransports: ['ws', 'wss'],
  //   disableStats:      true,
  // }

  return new Echo({
    broadcaster: 'reverb',
    key:         import.meta.env.VITE_REVERB_APP_KEY,
    auth: { headers: { Authorization: `Bearer ${token}` } },
    ...reverbConfig,
    // ...pusherConfig,  // ← uncomment to switch back to Pusher
  })
}
