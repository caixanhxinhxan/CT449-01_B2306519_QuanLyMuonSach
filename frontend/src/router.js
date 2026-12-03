import { createRouter, createWebHistory } from 'vue-router'
import cfg from './config'
import Login from './views/Login.vue'
import Layout from './views/Layout.vue'
import Dashboard from './views/Dashboard.vue'
import Muon from './views/Muon.vue'
import CrudPage from './components/CrudPage.vue'

const crud = (path, c) => ({ path, component: CrudPage, props: () => ({ config: c }) })

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: Login },
    {
      path: '/',
      component: Layout,
      meta: { auth: true },
      children: [
        { path: '', component: Dashboard },
        { path: 'muon', component: Muon },
        crud('sach', cfg.sach),
        crud('nxb', cfg.nxb),
        crud('docgia', cfg.docgia),
        crud('nhanvien', cfg.nhanvien)
      ]
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  if (to.meta.auth && !localStorage.getItem('token')) return '/login'
})

export default router
