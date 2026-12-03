<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api, { errMsg } from '../api'

const router = useRouter()
const MSNV = ref('')
const Password = ref('')
const error = ref('')
const loading = ref(false)

async function login() {
  error.value = ''
  loading.value = true
  try {
    const { data } = await api.post('/auth/login', { MSNV: MSNV.value, Password: Password.value })
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    router.push('/')
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="d-flex align-items-center justify-content-center min-vh-100">
    <form class="card shadow-sm p-4" style="width: 380px" @submit.prevent="login">
      <h4 class="text-center mb-1">Quản lý mượn sách</h4>
      <p class="text-center text-muted small">Dành cho nhân viên thư viện</p>
      <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>
      <label class="form-label">Mã nhân viên</label>
      <input v-model="MSNV" class="form-control mb-3" placeholder="VD: NV001" autofocus required />
      <label class="form-label">Mật khẩu</label>
      <input v-model="Password" type="password" class="form-control mb-3" required />
      <button class="btn btn-primary w-100" :disabled="loading">{{ loading ? 'Đang đăng nhập...' : 'Đăng nhập' }}</button>
    </form>
  </div>
</template>
