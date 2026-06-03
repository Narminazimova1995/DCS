<template>
  <div v-if="isConnecting" class="cups-loading">
    <div class="cups-loading__box">
      <div class="cups-loading__spinner"></div>
      <p class="cups-loading__title">CUPS sisteminə qoşulur...</p>
      <div class="cups-loading__bar">
        <div class="cups-loading__fill"></div>
      </div>
    </div>
  </div>

  <template v-else>
    <router-view v-if="!isAuthorized" />
    <div v-if="isAuthorized">
      <HeaderBlock />
      <router-view />
    </div>
  </template>
</template>

<script setup>
import HeaderBlock from './components/HeaderBlock.vue'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const router = useRouter()
const store = useStore()

const isFirstLaunch = !sessionStorage.getItem('appStarted')
const isConnecting = ref(isFirstLaunch)

function handleDesktopMessage(event) {
  const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
  if (data?.type === 'connectionState' && data?.connected === true) {
    isConnecting.value = false
    sessionStorage.setItem('appStarted', 'true')
  }
}

onMounted(async () => {

  if (isFirstLaunch && window.chrome?.webview) {
    window.chrome.webview.addEventListener('message', handleDesktopMessage)
    await nextTick()
    requestAnimationFrame(() => {
      window.chrome.webview.postMessage(JSON.stringify({ type: 'vueReady' }))
    })
  }

  setTimeout(() => {
    if (isConnecting.value) {
      isConnecting.value = false
      sessionStorage.setItem('appStarted', 'true')
    }
  }, 3000)

  if (!store.getters['auth/IS_AUTH']) {
    await router.push({ name: 'auth' })
  } else {
    const lastRoute = localStorage.getItem('lastRoute')
    if (lastRoute) {
      await router.push(lastRoute)
    }
  }
})

onUnmounted(() => {
  window.chrome?.webview?.removeEventListener('message', handleDesktopMessage)
})

const isAuthorized = computed(() => store.getters['auth/IS_AUTH'])
</script>

<style lang="scss">
.swal-boarding {
  font-size: 22px !important;
  font-weight: 700 !important;
  min-width: 320px !important;

  .swal2-title {
    font-size: 26px !important;
  }

  .swal2-icon {
    width: 80px !important;
    height: 80px !important;
  }
}

.el-select {
  width: 100%;
  .el-input {
    width: 100%;
  }
}
</style>

<style scoped>
.cups-loading {
  position: fixed;
  inset: 0;
  background: #0a0f1e;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.cups-loading__box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.cups-loading__spinner {
  width: 56px;
  height: 56px;
  border: 4px solid rgba(255, 255, 255, 0.1);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

.cups-loading__title {
  color: #cbd5e1;
  font-size: 15px;
  letter-spacing: 0.5px;
  margin: 0;
}

.cups-loading__bar {
  width: 220px;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 99px;
  overflow: hidden;
}

.cups-loading__fill {
  height: 100%;
  background: #3b82f6;
  border-radius: 99px;
  animation: progress 2s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes progress {
  0%   { width: 0%; margin-left: 0; }
  50%  { width: 70%; margin-left: 15%; }
  100% { width: 0%; margin-left: 100%; }
}
</style>
