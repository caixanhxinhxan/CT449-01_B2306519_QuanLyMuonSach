import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token')
  if (t) c.headers.Authorization = 'Bearer ' + t
  return c
})

api.interceptors.response.use(
  (r) => r,
  (e) => {
    // Hết phiên (không tính lỗi sai mật khẩu ở trang đăng nhập)
    if (e.response?.status === 401 && !location.pathname.startsWith('/login')) {
      localStorage.clear()
      location.href = '/login'
    }
    return Promise.reject(e)
  }
)

export const errMsg = (e) => e.response?.data?.message || e.message
export const fmtDate = (s) => (s ? new Date(s).toLocaleDateString('vi-VN') : '')
export const fmtMoney = (n) => (n || n === 0 ? new Intl.NumberFormat('vi-VN').format(n) + ' đ' : '')
export const user = () => JSON.parse(localStorage.getItem('user') || 'null')

export default api
