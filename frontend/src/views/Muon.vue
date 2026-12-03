<script setup>
import { ref, onMounted } from 'vue'
import api, { errMsg, fmtDate } from '../api'

const rows = ref([])
const docgia = ref([])
const sach = ref([])
const q = ref('')
const tt = ref('')
const form = ref({ MaDocGia: '', MaSach: '', NgayMuon: new Date().toISOString().slice(0, 10) })
const error = ref('')
const ok = ref('')
let timer

async function load() {
  try {
    rows.value = (await api.get('/muon', { params: { q: q.value, tt: tt.value } })).data
  } catch (e) {
    error.value = errMsg(e)
  }
}
async function loadLists() {
  docgia.value = (await api.get('/docgia')).data
  sach.value = (await api.get('/sach')).data
}
function onSearch() {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
}
async function muon() {
  error.value = ok.value = ''
  try {
    await api.post('/muon', form.value)
    ok.value = 'Đã lập phiếu mượn'
    form.value.MaSach = ''
    await Promise.all([load(), loadLists()])
  } catch (e) {
    error.value = errMsg(e)
  }
}
async function tra(p) {
  error.value = ok.value = ''
  try {
    await api.post(`/muon/${p._id}/tra`)
    ok.value = `Đã ghi nhận trả: ${p.TenSach}`
    await Promise.all([load(), loadLists()])
  } catch (e) {
    error.value = errMsg(e)
  }
}
async function xoa(p) {
  if (!confirm('Xóa phiếu mượn này?')) return
  error.value = ok.value = ''
  try {
    await api.delete(`/muon/${p._id}`)
    await Promise.all([load(), loadLists()])
  } catch (e) {
    error.value = errMsg(e)
  }
}
const badge = { 'Đang mượn': 'primary', 'Quá hạn': 'danger', 'Đã trả': 'success' }

onMounted(() => {
  load()
  loadLists()
})
</script>

<template>
  <h4 class="mb-3">Mượn / trả sách</h4>
  <div v-if="error" class="alert alert-danger py-2" @click="error = ''">{{ error }}</div>
  <div v-if="ok" class="alert alert-success py-2" @click="ok = ''">{{ ok }}</div>

  <form class="card border-0 shadow-sm mb-4" @submit.prevent="muon">
    <div class="card-body">
      <h6>Lập phiếu mượn</h6>
      <div class="row g-2 align-items-end">
        <div class="col-md-4">
          <label class="form-label small">Độc giả</label>
          <select v-model="form.MaDocGia" class="form-select" required>
            <option value="" disabled>-- Chọn độc giả --</option>
            <option v-for="d in docgia" :key="d.MaDocGia" :value="d.MaDocGia">{{ d.MaDocGia }} - {{ d.HoLot }} {{ d.Ten }}</option>
          </select>
        </div>
        <div class="col-md-4">
          <label class="form-label small">Sách</label>
          <select v-model="form.MaSach" class="form-select" required>
            <option value="" disabled>-- Chọn sách --</option>
            <option v-for="b in sach" :key="b.MaSach" :value="b.MaSach" :disabled="!b.SoQuyen">
              {{ b.MaSach }} - {{ b.TenSach }} (còn {{ b.SoQuyen }})
            </option>
          </select>
        </div>
        <div class="col-md-2">
          <label class="form-label small">Ngày mượn</label>
          <input v-model="form.NgayMuon" type="date" class="form-control" required />
        </div>
        <div class="col-md-2"><button class="btn btn-primary w-100">Cho mượn</button></div>
      </div>
    </div>
  </form>

  <div class="card border-0 shadow-sm">
    <div class="card-body">
      <div class="row g-2 mb-3">
        <div class="col-md-6">
          <input v-model="q" class="form-control" placeholder="Tìm theo độc giả hoặc tên sách..." @input="onSearch" />
        </div>
        <div class="col-md-3">
          <select v-model="tt" class="form-select" @change="load">
            <option value="">Tất cả phiếu</option>
            <option value="dangmuon">Chưa trả</option>
            <option value="quahan">Quá hạn</option>
            <option value="datra">Đã trả</option>
          </select>
        </div>
      </div>
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr>
              <th>Độc giả</th><th>Sách</th><th>Ngày mượn</th><th>Hạn trả (dự kiến)</th><th>Ngày trả</th><th>Trạng thái</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in rows" :key="p._id">
              <td>{{ p.MaDocGia }} - {{ p.HoTen }}</td>
              <td>{{ p.TenSach }}</td>
              <td>{{ fmtDate(p.NgayMuon) }}</td>
              <td>{{ fmtDate(p.HanTra) }}</td>
              <td>{{ fmtDate(p.NgayTra) }}</td>
              <td><span class="badge" :class="'text-bg-' + badge[p.TrangThai]">{{ p.TrangThai }}</span></td>
              <td class="text-end text-nowrap">
                <button v-if="!p.NgayTra" class="btn btn-sm btn-success me-1" @click="tra(p)">Trả sách</button>
                <button class="btn btn-sm btn-outline-danger" @click="xoa(p)">Xóa</button>
              </td>
            </tr>
            <tr v-if="!rows.length"><td colspan="7" class="text-center text-muted">Không có phiếu nào</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
