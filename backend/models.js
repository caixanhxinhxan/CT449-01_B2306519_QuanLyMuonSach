// Đúng 5 bảng của lược đồ QuanLyMuonSach, không thêm cột nào.
const mongoose = require('mongoose');
const { Schema } = mongoose;
const opt = (name) => ({ collection: name, versionKey: false });

const NhaXuatBan = mongoose.model(
  'NhaXuatBan',
  new Schema(
    {
      MaNXB: { type: String, required: [true, 'Thiếu mã NXB'], unique: true, trim: true },
      TenNXB: { type: String, required: [true, 'Thiếu tên NXB'], trim: true },
      DiaChi: { type: String, trim: true },
    },
    opt('NhaXuatBan')
  )
);

const Sach = mongoose.model(
  'Sach',
  new Schema(
    {
      MaSach: { type: String, required: [true, 'Thiếu mã sách'], unique: true, trim: true },
      TenSach: { type: String, required: [true, 'Thiếu tên sách'], trim: true },
      DonGia: { type: Number, min: [0, 'Đơn giá không được âm'], default: 0 },
      SoQuyen: { type: Number, min: [0, 'Số quyển không được âm'], default: 0 },
      NamXuatBan: { type: Number, min: [0, 'Năm xuất bản không hợp lệ'] },
      MaNXB: { type: String, trim: true },
      NguonGocTacGia: { type: String, trim: true },
    },
    opt('Sach')
  )
);

const DocGia = mongoose.model(
  'DocGia',
  new Schema(
    {
      MaDocGia: { type: String, required: [true, 'Thiếu mã độc giả'], unique: true, trim: true },
      HoLot: { type: String, trim: true },
      Ten: { type: String, required: [true, 'Thiếu tên độc giả'], trim: true },
      NgaySinh: { type: Date },
      Phai: { type: String, trim: true },
      DiaChi: { type: String, trim: true },
      DienThoai: { type: String, trim: true },
    },
    opt('DocGia')
  )
);

const NhanVien = mongoose.model(
  'NhanVien',
  new Schema(
    {
      MSNV: { type: String, required: [true, 'Thiếu mã nhân viên'], unique: true, trim: true },
      HoTenNV: { type: String, required: [true, 'Thiếu họ tên nhân viên'], trim: true },
      Password: { type: String, required: [true, 'Thiếu mật khẩu'] },
      ChucVu: { type: String, trim: true },
      DiaChi: { type: String, trim: true },
      SoDienThoai: { type: String, trim: true },
    },
    opt('NhanVien')
  )
);

// Khóa chính của bảng này gồm (MaDocGia, MaSach, NgayMuon)
const theoDoiSchema = new Schema(
  {
    MaDocGia: { type: String, required: true },
    MaSach: { type: String, required: true },
    NgayMuon: { type: Date, required: true },
    NgayTra: { type: Date, default: null },
  },
  opt('TheoDoiMuonSach')
);
theoDoiSchema.index({ MaDocGia: 1, MaSach: 1, NgayMuon: 1 }, { unique: true });
const TheoDoiMuonSach = mongoose.model('TheoDoiMuonSach', theoDoiSchema);

module.exports = { NhaXuatBan, Sach, DocGia, NhanVien, TheoDoiMuonSach };
