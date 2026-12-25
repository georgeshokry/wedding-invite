import { createRouter, createWebHistory } from 'vue-router'
import GateView from './views/GateView.vue'
import InviteView from './views/InviteView.vue'
import AdminView from './views/AdminView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'gate', component: GateView },
    { path: '/invite/:inviteId', name: 'invite', component: InviteView },
    { path: '/invite/:slug/:inviteId', redirect: (to) => `/invite/${String(to.params.inviteId)}` },
    { path: '/admin', name: 'admin', component: AdminView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
