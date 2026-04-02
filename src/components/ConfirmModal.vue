<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="overlay" @click.self="$emit('update:modelValue', false)">
        <div class="modal">
          <div class="modal-icon" v-if="icon">{{ icon }}</div>
          <h3 class="modal-title">{{ title }}</h3>
          <p class="modal-message">{{ message }}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" @click="$emit('update:modelValue', false)">
              {{ cancelLabel }}
            </button>
            <button :class="['btn', confirmClass]" @click="confirm">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  modelValue:   { type: Boolean, required: true },
  title:        { type: String,  default: 'Are you sure?' },
  message:      { type: String,  default: '' },
  icon:         { type: String,  default: '' },
  confirmLabel: { type: String,  default: 'Confirm' },
  cancelLabel:  { type: String,  default: 'Cancel' },
  confirmClass: { type: String,  default: 'btn-danger' },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

function confirm() {
  emit('confirm')
  emit('update:modelValue', false)
}
</script>

<style scoped>
.overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000; padding: 24px;
}
.modal {
  background: #fff;
  border-radius: 14px;
  padding: 32px 28px 24px;
  width: 100%; max-width: 380px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0,0,0,.2);
}
.modal-icon    { font-size: 44px; margin-bottom: 12px; }
.modal-title   { font-size: 18px; font-weight: 700; margin-bottom: 8px; }
.modal-message { font-size: 14px; color: #6b7280; margin-bottom: 24px; line-height: 1.5; }
.modal-actions { display: flex; gap: 10px; }
.modal-actions .btn { flex: 1; }
.btn-ghost {
  background: #f3f4f6; color: #374151;
  border: none; padding: 10px 20px;
  border-radius: 8px; font-weight: 600;
  font-size: 14px; cursor: pointer;
}
.btn-ghost:hover { background: #e5e7eb; }

/* Transition */
.modal-enter-active, .modal-leave-active { transition: opacity .2s ease; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform .2s ease, opacity .2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: scale(.95); opacity: 0; }
</style>
