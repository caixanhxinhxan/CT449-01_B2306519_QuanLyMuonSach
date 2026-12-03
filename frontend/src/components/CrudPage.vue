<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import api, { errMsg, fmtDate, fmtMoney } from '../api'

const props = defineProps({ config: { type: Object, required: true } })

const rows = ref([])
const q = ref('')
const page = ref(1)
const SIZE = 10
const error = ref('')
const ok = ref('')
const show = ref(false)
const editing = ref(false)
const form = reactive({})
const formErr = ref('')
const opts = reactive({}) // danh sách cho ô chọn lấy từ API (VD: nhà xuất bản)
let timer

const columns = computed(() => props.config.fields.filter((f) => f.list !== false))
const pages = computed(() => Math.max(1, Math.ceil(rows.value.length / SIZE)))
const view = computed(() => rows.value.slice((page.value - 1) * SIZE, page.value * SIZE))

async function load() {
  try {
    rows.value = (await api.get(props.config.endpoint, { params: { q: q.value } })).data
    page.value = 1
  } catch (e) {
    error.value = errMsg(e)
  }
}
async function loadOpts() {
  for (const f of props.config.fields) {
    if (f.optionsFrom) opts[f.key] = (await api.get(f.optionsFrom)).data
  }
}
function onSearch() {
  clearTimeout(timer)
  timer = setTimeout(load, 300)
}
function optionList(f) {
  if (f.options) return f.options.map((o) => ({ value: o, label: o }))
  return (opts[f.key] || []).map((o) => ({ value: o[f.optionValue], label: o[f.optionLabel] }))
}
function cell(row, f) {
  const v = row[f.key]
  if (f.type === 'date') return fmtDate(v)
  if (f.type === 'money') return fmtMoney(v)
  if (f.optionsFrom) return optionList(f).find((o) => o.value === v)?.label || v || ''
  return v ?? ''
}
function openAdd() {
  for (const f of props.config.fields) form[f.key] = ''
  editing.value = false
  formErr.value = ''
  show.value = true
}
function openEdit(row) {
  for (const f of props.config.fields) {
    form[f.key] = f.type === 'date' ? (row[f.key] || '').slice(0, 10) : f.type === 'password' ? '' : row[f.key] ?? ''
  }
  editing.value = true
  formErr.value = ''
  show.value = true
}
async function save() {
  formErr.value = ''
  try {
    const key = props.config.key
    if (editing.value) await api.put(`${props.config.endpoint}/${form[key]}`, { ...form })
    else await api.post(props.config.endpoint, { ...form })
    show.value = false
    ok.value = editing.value ? 'Đã cập nhật' : 'Đã thêm mới'
    await load()
  } catch (e) {
    formErr.value = errMsg(e)
  }
}
async function remove(row) {
  if (!confirm('Xóa bản ghi này?')) return
  error.value = ok.value = ''
  try {
    await api.delete(`${props.config.endpoint}/${row[props.config.key]}`)
    ok.value = 'Đã xóa'
    await load()
  } catch (e) {
    error.value = errMsg(e)
  }
}
const inputType = (f) => (f.type === 'money' ? 'number' : f.type || 'text')

onMounted(() => {
  load()
  loadOpts()
})
</script>

<template>
  <div class="d-flex justify-content-between align-items-center mb-3">
    <h4 class="mb-0">{{ config.title }}</h4>
    <button class="btn btn-primary" @click="openAdd">+ Thêm mới</button>
  </div>
  <div v-if="error" class="alert alert-danger py-2" @click="error = ''">{{ error }}</div>
  <div v-if="ok" class="alert alert-success py-2" @click="ok = ''">{{ ok }}</div>

  <div class="card border-0 shadow-sm">
    <div class="card-body">
      <input v-model="q" class="form-control mb-3" placeholder="Tìm kiếm..." @input="onSearch" />
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead>
            <tr>
              <th v-for="f in columns" :key="f.key">{{ f.label }}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in view" :key="row[config.key]">
              <td v-for="f in columns" :key="f.key">{{ cell(row, f) }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-primary me-1" @click="openEdit(row)">Sửa</button>
                <button class="btn btn-sm btn-outline-danger" @click="remove(row)">Xóa</button>
              </td>
            </tr>
            <tr v-if="!rows.length"><td :colspan="columns.length + 1" class="text-center text-muted">Không có dữ liệu</td></tr>
          </tbody>
        </table>
      </div>
      <nav v-if="pages > 1">
        <ul class="pagination pagination-sm justify-content-center mb-0">
          <li class="page-item" :class="{ disabled: page === 1 }"><a class="page-link" href="#" @click.prevent="page--">‹</a></li>
          <li v-for="n in pages" :key="n" class="page-item" :class="{ active: n === page }">
            <a class="page-link" href="#" @click.prevent="page = n">{{ n }}</a>
          </li>
          <li class="page-item" :class="{ disabled: page === pages }"><a class="page-link" href="#" @click.prevent="page++">›</a></li>
        </ul>
      </nav>
    </div>
  </div>

  <div v-if="show" class="modal d-block" style="background: rgba(0, 0, 0, 0.45)">
    <div class="modal-dialog modal-dialog-scrollable">
      <form class="modal-content" @submit.prevent="save">
        <div class="modal-header">
          <h5 class="modal-title">{{ editing ? 'Cập nhật' : 'Thêm mới' }}</h5>
          <button type="button" class="btn-close" @click="show = false"></button>
        </div>
        <div class="modal-body">
          <div v-if="formErr" class="alert alert-danger py-2">{{ formErr }}</div>
          <div v-for="f in config.fields" :key="f.key" class="mb-3">
            <label class="form-label">{{ f.label }} <span v-if="f.required" class="text-danger">*</span></label>
            <select v-if="f.type === 'select'" v-model="form[f.key]" class="form-select">
              <option value="">-- Chọn --</option>
              <option v-for="o in optionList(f)" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
            <input
              v-else
              v-model="form[f.key]"
              :type="inputType(f)"
              :min="f.type === 'number' || f.type === 'money' ? 0 : undefined"
              class="form-control"
              :required="f.required || (f.type === 'password' && !editing)"
              :readonly="f.key === config.key && editing"
              :placeholder="f.key === config.key && !editing ? 'Để trống để tự sinh mã' : f.type === 'password' && editing ? 'Để trống nếu không đổi' : ''"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="show = false">Hủy</button>
          <button class="btn btn-primary">Lưu</button>
        </div>
      </form>
    </div>
  </div>
</template>
