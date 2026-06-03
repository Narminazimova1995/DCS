import { createRouter, createWebHistory } from 'vue-router'
// import FlightEdit from '@/pages/flights/Edit.vue'
// import FlightCreate from '@/pages/flights/Create.vue'

const routes = [
  {
    path: '/login',
    name: 'auth',
    component: () => import(/* webpackChunkName: "Login" */ '@/pages/auth/Login.vue'),
  },
  {
    path: '/desko',
    name: 'desko',
    component: () => import(/* webpackChunkName: "Home.vue" */ '@/pages/Desko/DeskoHome.vue'),
  },
  {
    path: '/dcs',
    name: 'dcs',
    component: () => import(/* webpackChunkName: "Home.vue" */ '@/pages/dcs/dcs.vue'),
  },
  {
    path: '/FlightDetails',
    name: 'FlightDetails',
    component: () => import(/* webpackChunkName: "Home.vue" */ '@/pages/dcs/FlightDetails.vue'),
  },
  {
    path: '/PrintManifest',
    name: 'PrintManifest',
    component: () => import('@/pages/dcs/PrintManifest.vue'),
  },
  {
    path: '/admin/flights',
    name: 'AdminFlights',
    component: () => import('@/pages/admin/AdminFlights.vue'),
  },
  { path: '/', name: 'dashboard', redirect: { name: 'dcs' } },

]

const router = createRouter({
  history: createWebHistory(), routes, linkActiveClass: 'menu-item-active',
})

export default router
