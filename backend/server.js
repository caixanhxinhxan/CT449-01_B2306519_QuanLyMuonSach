require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', require('./routes'));

app.use((req, res) => res.status(404).json({ message: 'Không tìm thấy đường dẫn' }));

// Bắt lỗi chung, trả về JSON để giao diện hiển thị
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Lỗi máy chủ';
  if (err.code === 11000) {
    status = 409;
    message = 'Mã hoặc bản ghi này đã tồn tại';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join('; ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Dữ liệu không hợp lệ';
  }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
});

const PORT = process.env.PORT || 3000;
const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/QuanLyMuonSach';

mongoose
  .connect(URI)
  .then(() => app.listen(PORT, () => console.log(`API chạy tại http://localhost:${PORT}/api`)))
  .catch((e) => {
    console.error('Không kết nối được MongoDB:', e.message);
    process.exit(1);
  });
