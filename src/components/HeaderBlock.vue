<template>
  <div class="header-container">
    <el-menu
        :default-active="activeIndex"
        class="el-menu-demo"
        mode="horizontal"
        background-color="#3b5998"
        text-color="#fff"
        active-text-color="#ffd04b"
        :router="true"
    >
      <el-menu-item
          index="dcs"
          :route="{ name: 'dcs' }"
      >
        DCS
      </el-menu-item>
      <el-menu-item
          index="desko"
          :route="{ name: 'desko' }"
      >
        BOARD
      </el-menu-item>

      <el-menu-item
          index="AdminFlights"
          :route="{ name: 'AdminFlights' }"
      >
        ADMIN
      </el-menu-item>

      <el-menu-item
          index="logout"
          class="logout-item"
          @click="logout"
      >
        🔓 Log out
      </el-menu-item>
    </el-menu>
  </div>
</template>
<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { computed } from 'vue'

const route = useRoute()
const router = useRouter()
const store = useStore()

const activeIndex = computed(() => route.name)

const logout = () => {
  store.dispatch('auth/LOGOUT')
}
</script>
<style scoped>
.header-container {
  position: fixed;
  top: 0;
  width: 100%;
  z-index: 99999;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  animation: fadeDown 0.6s ease forwards;
}

.el-menu-demo {
  border-bottom: none !important;
  display: flex !important;
}

.logout-item {
  margin-left: auto !important;
}

.el-menu-item {
  font-weight: bold;
  font-size: 16px;
  transition: all 0.3s;
}

.el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  color: #ffd04b !important;
  transform: scale(1.05);
}

@keyframes fadeDown {
  0% {
    transform: translateY(-20px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}
</style>
