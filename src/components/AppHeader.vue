<template>
  <header class="header">
    <div class="header-left">
      <span class="header-title">{{ title }}</span>
      <span v-if="status" :class="['badge', `badge-${status}`]">{{ status }}</span>
    </div>
    <div class="header-right">
      <span class="header-user">{{ user?.name }}</span>
      <button class="btn btn-sm btn-danger" @click="$emit('logout')">Logout</button>
    </div>
  </header>
</template>

<script setup>
defineProps({ title: String, status: String, user: Object })
defineEmits(['logout'])
</script>

<style scoped>
.header       { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; background: #fff; border-bottom: 1px solid #e5e7eb; }
.header-left  { display: flex; align-items: center; gap: 10px; }
.header-title { font-size: 17px; font-weight: 700; }
.header-right { display: flex; align-items: center; gap: 12px; }
.header-user  { font-size: 13px; color: #6b7280; }
</style>
