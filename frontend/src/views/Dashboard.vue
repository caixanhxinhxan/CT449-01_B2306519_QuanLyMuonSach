<script setup>
import { ref, computed, onMounted } from 'vue'
import api, { errMsg } from '../api'

const s = ref(null)
const error = ref('')

onMounted(async () => {
  try {
    s.value = (await api.get('/thongke')).data
  } catch (e) {
    error.value = errMsg(e)
  }
})

const max = computed(() => Math.max(1, ...(s.value?.bayNgay || []).map((d) => d.soPhieu)))
const cards = computed(() =>
  s.value
    ? [
        { t: 'Đầu sách', v: s.value.sach, c: 'primary' },
        { t: 'Độc giả', v: s.value.docgia, c: 'success' },
        { t: 'Đang mượn', v: s.value.dangMuon, c: 'warning' },
        { t: `Quá hạn (> ${s.value.hanNgay} ngày)`, v: s.value.quaHan, c: 'danger' }
      ]
    : []
)
const ngayNgan = (d) => d.slice(8, 10) + '/' + d.slice(5, 7)
</script>

<template>
  <h4 class="mb-3">Tổng quan</h4>
  <div v-if="error" class="alert alert-danger">{{ error }}</div>
  <template v-if="s">
    <div class="row g-3 mb-4">
      <div v-for="c in cards" :key="c.t" class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div class="text-muted small">{{ c.t }}</div>
            <div class="fs-2 fw-bold" :class="'text-' + c.c">{{ c.v }}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="row g-3">
      <div class="col-lg-7">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <h6>Số phiếu mượn 7 ngày gần nhất</h6>
            <div class="d-flex align-items-end gap-2" style="height: 180px">
              <div v-for="d in s.bayNgay" :key="d.ngay" class="flex-fill text-center">
                <div class="small">{{ d.soPhieu }}</div>
                <div class="bg-primary rounded-top" :style="{ height: (d.soPhieu / max) * 130 + 'px', minHeight: '2px' }"></div>
                <div class="small text-muted">{{ ngayNgan(d.ngay) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <h6>Sách được mượn nhiều nhất</h6>
            <ol class="mb-0 ps-3">
              <li v-for="b in s.top" :key="b.MaSach">{{ b.TenSach }} <span class="text-muted">({{ b.luot }} lượt)</span></li>
            </ol>
            <p v-if="!s.top.length" class="text-muted mb-0">Chưa có dữ liệu mượn</p>
          </div>
        </div>
      </div>
    </div>
  </template>
</template>
