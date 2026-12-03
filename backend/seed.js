// Chạy: npm run seed  (xóa dữ liệu cũ và nạp dữ liệu mẫu để demo)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { NhaXuatBan, Sach, DocGia, NhanVien, TheoDoiMuonSach } = require('./models');

const ago = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/QuanLyMuonSach');
  await Promise.all([NhaXuatBan, Sach, DocGia, NhanVien, TheoDoiMuonSach].map((m) => m.deleteMany({})));
  await TheoDoiMuonSach.syncIndexes();

  const pw = await bcrypt.hash('123456', 10);
  await NhanVien.insertMany([
    { MSNV: 'NV001', HoTenNV: 'Nguyễn Văn An', Password: pw, ChucVu: 'Quản trị', DiaChi: 'Ninh Kiều, Cần Thơ', SoDienThoai: '0901000001' },
    { MSNV: 'NV002', HoTenNV: 'Lê Thị Bích', Password: pw, ChucVu: 'Thủ thư', DiaChi: 'Cái Răng, Cần Thơ', SoDienThoai: '0901000002' },
  ]);

  await NhaXuatBan.insertMany([
    { MaNXB: 'NXB001', TenNXB: 'NXB Kim Đồng', DiaChi: 'Hà Nội' },
    { MaNXB: 'NXB002', TenNXB: 'NXB Văn học', DiaChi: 'Hà Nội' },
    { MaNXB: 'NXB003', TenNXB: 'NXB Trẻ', DiaChi: 'TP. Hồ Chí Minh' },
    { MaNXB: 'NXB004', TenNXB: 'NXB Tổng hợp TP.HCM', DiaChi: 'TP. Hồ Chí Minh' },
    { MaNXB: 'NXB005', TenNXB: 'NXB Thế Giới', DiaChi: 'Hà Nội' },
  ]);

  const books = [
    ['S001', 'Dế Mèn phiêu lưu ký', 65000, 8, 2019, 'NXB001', 'Tô Hoài'],
    ['S002', 'Số đỏ', 78000, 6, 2020, 'NXB002', 'Vũ Trọng Phụng'],
    ['S003', 'Chí Phèo', 52000, 7, 2018, 'NXB002', 'Nam Cao'],
    ['S004', 'Tắt đèn', 48000, 5, 2017, 'NXB002', 'Ngô Tất Tố'],
    ['S005', 'Nhà giả kim', 79000, 10, 2020, 'NXB002', 'Paulo Coelho'],
    ['S006', 'Đắc nhân tâm', 86000, 12, 2021, 'NXB004', 'Dale Carnegie'],
    ['S007', 'Sapiens: Lược sử loài người', 189000, 4, 2021, 'NXB005', 'Yuval Noah Harari'],
    ['S008', 'Cho tôi xin một vé đi tuổi thơ', 70000, 9, 2018, 'NXB003', 'Nguyễn Nhật Ánh'],
    ['S009', 'Mắt biếc', 75000, 8, 2019, 'NXB003', 'Nguyễn Nhật Ánh'],
    ['S010', 'Tôi thấy hoa vàng trên cỏ xanh', 85000, 6, 2020, 'NXB003', 'Nguyễn Nhật Ánh'],
  ];
  await Sach.insertMany(
    books.map(([MaSach, TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, NguonGocTacGia]) => ({
      MaSach, TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, NguonGocTacGia,
    }))
  );

  await DocGia.insertMany([
    { MaDocGia: 'DG001', HoLot: 'Trần Minh', Ten: 'Khoa', NgaySinh: new Date('2003-05-12'), Phai: 'Nam', DiaChi: 'Ninh Kiều, Cần Thơ', DienThoai: '0912000001' },
    { MaDocGia: 'DG002', HoLot: 'Phạm Thị', Ten: 'Lan', NgaySinh: new Date('2004-01-20'), Phai: 'Nữ', DiaChi: 'Bình Thủy, Cần Thơ', DienThoai: '0912000002' },
    { MaDocGia: 'DG003', HoLot: 'Võ Hoàng', Ten: 'Nam', NgaySinh: new Date('2002-09-03'), Phai: 'Nam', DiaChi: 'Cái Răng, Cần Thơ', DienThoai: '0912000003' },
    { MaDocGia: 'DG004', HoLot: 'Huỳnh Ngọc', Ten: 'Mai', NgaySinh: new Date('2003-11-30'), Phai: 'Nữ', DiaChi: 'Ô Môn, Cần Thơ', DienThoai: '0912000004' },
    { MaDocGia: 'DG005', HoLot: 'Đặng Quốc', Ten: 'Huy', NgaySinh: new Date('2001-07-08'), Phai: 'Nam', DiaChi: 'Thốt Nốt, Cần Thơ', DienThoai: '0912000005' },
  ]);

  // [độc giả, sách, ngày mượn cách đây bao nhiêu ngày, ngày trả cách đây bao nhiêu ngày | null]
  const phieu = [
    ['DG001', 'S001', 30, 20],
    ['DG002', 'S005', 25, 15],
    ['DG003', 'S006', 20, 8],
    ['DG004', 'S008', 6, 2],
    ['DG001', 'S003', 22, null], // quá hạn
    ['DG002', 'S007', 5, null],
    ['DG003', 'S009', 3, null],
    ['DG005', 'S010', 1, null],
  ];
  for (const [MaDocGia, MaSach, m, t] of phieu) {
    await TheoDoiMuonSach.create({ MaDocGia, MaSach, NgayMuon: ago(m), NgayTra: t === null ? null : ago(t) });
    if (t === null) await Sach.updateOne({ MaSach }, { $inc: { SoQuyen: -1 } }); // đang mượn thì kho giảm
  }

  console.log('Đã nạp dữ liệu mẫu. Đăng nhập: NV001 / 123456 (Quản trị) hoặc NV002 / 123456 (Thủ thư)');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
