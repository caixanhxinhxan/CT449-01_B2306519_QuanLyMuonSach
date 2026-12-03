# Quản lý mượn sách

Bài tập lớn học phần CT449 - Phát triển ứng dụng web.

- Họ tên: Trương Vũ Bình
- MSSV: B2306519
- Nhóm: 01

Web quản lý mượn sách cho nhân viên thư viện, làm theo CSDL QuanLyMuonSach gồm 5 bảng: NHAXUATBAN, SACH, DOCGIA, THEODOIMUONSACH, NHANVIEN.

Công nghệ: Vue 3 (Vite), Bootstrap 5 cho frontend; Node.js, Express, Mongoose, JWT cho backend; MongoDB.

## Cài đặt

Cần có Node.js 18 trở lên và MongoDB đang chạy ở `127.0.0.1:27017`.

Backend:

```
cd backend
npm install
cp .env.example .env
npm run seed
npm start
```

(Windows dùng `copy` thay cho `cp`.)

Frontend (mở terminal khác):

```
cd frontend
npm install
npm run dev
```

Truy cập http://localhost:5173

Tài khoản thử: `NV001 / 123456` (Quản trị), `NV002 / 123456` (Thủ thư).

## Chức năng

- Đăng nhập, đăng xuất bằng JWT
- Quản lý sách, nhà xuất bản, độc giả, nhân viên (nhân viên chỉ Quản trị mới thấy)
- Mượn sách, trả sách
- Tra cứu phiếu mượn, lọc theo chưa trả, quá hạn, đã trả
- Thống kê tổng quan

## Ghi chú

- Phiếu chưa có ngày trả là đang mượn. Quá hạn được tính lúc hiển thị (mặc định 14 ngày), không lưu trong CSDL.
- Cột `NGUONGOC/TACGIA` đặt tên trường là `NguonGocTacGia` vì MongoDB không dùng dấu `/` trong tên trường.
- Để trống mã khi thêm thì hệ thống tự sinh (S001, NXB001, DG001, NV001).
- Mật khẩu nhân viên được băm bằng bcrypt.
