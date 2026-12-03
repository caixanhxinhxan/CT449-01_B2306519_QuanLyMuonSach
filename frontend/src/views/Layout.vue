<script setup>
import { useRouter } from 'vue-router'
import { user } from '../api'

const router = useRouter()
const me = user()

function logout() {
  localStorage.clear()
  router.push('/login')
}
</script>

<template>
  <div class="d-flex">
    <aside class="sidebar p-3" style="width: 230px">
      <h5 class="text-white mb-4">📚 Thư viện</h5>
      <nav class="nav flex-column gap-1">
        <router-link class="nav-link" to="/">Tổng quan</router-link>
        <router-link class="nav-link" to="/muon">Mượn / trả sách</router-link>
        <router-link class="nav-link" to="/sach">Sách</router-link>
        <router-link class="nav-link" to="/nxb">Nhà xuất bản</router-link>
        <router-link class="nav-link" to="/docgia">Độc giả</router-link>
        <router-link v-if="me?.ChucVu === 'Quản trị'" class="nav-link" to="/nhanvien">Nhân viên</router-link>
      </nav>
    </aside>
    <div class="flex-grow-1">
      <header class="bg-white border-bottom px-4 py-2 d-flex justify-content-end align-items-center gap-3">
        <span class="text-muted">{{ me?.HoTenNV }} ({{ me?.ChucVu }})</span>
        <button class="btn btn-outline-secondary btn-sm" @click="logout">Đăng xuất</button>
      </header>
      <main class="p-4">
        <router-view :key="$route.path" />
      </main>
    </div>
  </div>
</template>
