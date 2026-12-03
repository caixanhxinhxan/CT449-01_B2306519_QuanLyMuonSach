// Cấu hình các trang CRUD, khớp từng cột với lược đồ CSDL QuanLyMuonSach.
export default {
  sach: {
    title: 'Quản lý sách',
    endpoint: '/sach',
    key: 'MaSach',
    fields: [
      { key: 'MaSach', label: 'Mã sách' },
      { key: 'TenSach', label: 'Tên sách', required: true },
      { key: 'NguonGocTacGia', label: 'Nguồn gốc / Tác giả' },
      { key: 'MaNXB', label: 'Nhà xuất bản', type: 'select', optionsFrom: '/nxb', optionValue: 'MaNXB', optionLabel: 'TenNXB' },
      { key: 'NamXuatBan', label: 'Năm XB', type: 'number' },
      { key: 'DonGia', label: 'Đơn giá', type: 'money' },
      { key: 'SoQuyen', label: 'Số quyển (còn)', type: 'number' }
    ]
  },
  nxb: {
    title: 'Quản lý nhà xuất bản',
    endpoint: '/nxb',
    key: 'MaNXB',
    fields: [
      { key: 'MaNXB', label: 'Mã NXB' },
      { key: 'TenNXB', label: 'Tên NXB', required: true },
      { key: 'DiaChi', label: 'Địa chỉ' }
    ]
  },
  docgia: {
    title: 'Quản lý độc giả',
    endpoint: '/docgia',
    key: 'MaDocGia',
    fields: [
      { key: 'MaDocGia', label: 'Mã độc giả' },
      { key: 'HoLot', label: 'Họ lót' },
      { key: 'Ten', label: 'Tên', required: true },
      { key: 'NgaySinh', label: 'Ngày sinh', type: 'date' },
      { key: 'Phai', label: 'Phái', type: 'select', options: ['Nam', 'Nữ'] },
      { key: 'DiaChi', label: 'Địa chỉ' },
      { key: 'DienThoai', label: 'Điện thoại' }
    ]
  },
  nhanvien: {
    title: 'Quản lý nhân viên',
    endpoint: '/nhanvien',
    key: 'MSNV',
    fields: [
      { key: 'MSNV', label: 'MSNV' },
      { key: 'HoTenNV', label: 'Họ tên', required: true },
      { key: 'ChucVu', label: 'Chức vụ', type: 'select', options: ['Quản trị', 'Thủ thư'] },
      { key: 'SoDienThoai', label: 'Số điện thoại' },
      { key: 'DiaChi', label: 'Địa chỉ' },
      { key: 'Password', label: 'Mật khẩu', type: 'password', list: false }
    ]
  }
}
