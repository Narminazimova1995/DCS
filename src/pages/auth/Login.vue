<template>
  <div class="login-container" :style="{ backgroundImage: 'url(/assets/image/1.jpg)' }">
    <div class="login-card">
      <h1 class="title">DCS Admin Login</h1>
      <form @submit.prevent="login">
        <div class="input-group">
          <input
              v-model="data.form.username"
              type="text"
              placeholder="İstifadəçi adı"
              :class="{ 'input-error': data.errors.username }"
          />
        </div>
        <div class="input-group">
          <input
              v-model="data.form.password"
              type="password"
              placeholder="Şifrə"
              :class="{ 'input-error': data.errors.password }"
          />
        </div>
        <button
            class="login-button"
            :class="{ loading: data.isLoading }"
            :disabled="data.isLoading"
        >
          <span v-if="!data.isLoading">Daxil ol</span>
          <span v-else>Yüklənir...</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const data = reactive({
  form: {
    username: '',
    password: ''
  },
  errors: {},
  isLoading: false
})

onMounted(async () => {
  if (store.getters['auth/IS_AUTH']) {
    await router.push({ name: 'dashboard' })
  }
})

const login = async () => {
  if (data.isLoading) return

  data.isLoading = true
  data.errors = {}

  try {
    await store.dispatch('auth/LOGIN', data.form)
    router.push({ name: 'dcs' })
  } catch (e) {
    data.errors = e?.response?.data?.errors || {}
  } finally {
    data.isLoading = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  background-color: white;
  overflow: hidden;
}

.login-card {
  backdrop-filter: blur(12px);
  background: rgba(0, 60, 130, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 40px 30px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
  width: 100%;
  max-width: 400px;
  animation: fadeIn 1.2s ease forwards;
  transform: translateY(30px);
  opacity: 0;
}

@keyframes fadeIn {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.title {
  text-align: center;
  color: #ffffff;
  margin-bottom: 30px;
  font-size: 26px;
  letter-spacing: 1px;
}

.input-group {
  margin-bottom: 20px;
}

.input-group input {
  width: 100%;
  padding: 14px 16px;
  border: none;
  border-radius: 8px;
  outline: none;
  background-color: rgba(255, 255, 255, 0.15);
  color: #fff;
  transition: background-color 0.3s, box-shadow 0.3s;
}

.input-group input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.input-group input:focus {
  background-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 0 0 2px #00b4ff;
}

.input-error {
  border: 1px solid #ff6b6b !important;
}

.login-button {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #00b4ff, #0066ff);
  border: none;
  border-radius: 8px;
  color: #fff;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.3s;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 180, 255, 0.4);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.login-button.loading {
  position: relative;
}

.login-button.loading::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(255, 255, 255, 0.6);
  border-top: 3px solid #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  transform: translate(-50%, -50%);
}

@keyframes spin {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

</style>
