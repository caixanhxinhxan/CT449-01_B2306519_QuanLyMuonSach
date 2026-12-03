const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { NhaXuatBan, Sach, DocGia, NhanVien, TheoDoiMuonSach: Theo } = require('./models');

const SECRET = process.env.JWT_SECRET || 'dev-secret';
const HAN = Number(process.env.HAN_MUON_NGAY) || 14;
const DAY = 24 * 60 * 60 * 1000;

const router = express.Router();
const w = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const httpErr = (status, message) => Object.assign(new Error(message), { status });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Đăng nhập (chỉ nhân viên có Password) ----------
router.post(
  '/auth/login',
  w(async (req, res) => {
    const { MSNV, Password } = req.body || {};
    if (!MSNV || !Password) throw httpErr(400, 'Nhập mã nhân viên và mật khẩu');
    const nv = await NhanVien.findOne({ MSNV: String(MSNV).trim() }).lean();
    if (!nv || !(await bcrypt.compare(String(Password), nv.Password))) {
      throw httpErr(401, 'Mã nhân viên hoặc mật khẩu không đúng');
    }
    const user = { MSNV: nv.MSNV, HoTenNV: nv.HoTenNV, ChucVu: nv.ChucVu };
    const token = jwt.sign(user, SECRET, { expiresIn: '8h' });
    res.json({ token, user });
  })
);

// Mọi route bên dưới cần token
router.use((req, res, next) => {
  const h = req.headers.authorization || '';
  try {
    req.nv = jwt.verify(h.replace('Bearer ', ''), SECRET);
    next();
  } catch {
    next(httpErr(401, 'Phiên đăng nhập hết hạn, hãy đăng nhập lại'));
  }
});

const onlyAdmin = (req, res, next) =>
  req.nv.ChucVu === 'Quản trị' ? next() : next(httpErr(403, 'Chỉ nhân viên Quản trị mới dùng được chức năng này'));

// ---------- Sinh mã tự động (NXB001, S001, ...) ----------
async function nextCode(Model, field, prefix) {
  const docs = await Model.find({ [field]: new RegExp('^' + prefix + '\\d+$') }).select(field).lean();
  const max = docs.reduce((m, d) => Math.max(m, parseInt(d[field].slice(prefix.length), 10)), 0);
  return prefix + String(max + 1).padStart(3, '0');
}

// ---------- CRUD dùng chung ----------
function crud({ Model, key, prefix, search, filters = [], prep, beforeDelete, hide = [] }) {
  const r = express.Router();
  const clean = (d) => {
    const o = d.toObject ? d.toObject() : d;
    hide.forEach((k) => delete o[k]);
    return o;
  };

  r.get(
    '/',
    w(async (req, res) => {
      const f = {};
      const q = (req.query.q || '').trim();
      if (q) {
        const re = new RegExp(esc(q), 'i');
        f.$or = search.map((k) => ({ [k]: re }));
      }
      filters.forEach((k) => {
        if (req.query[k]) f[k] = req.query[k];
      });
      const rows = await Model.find(f).sort({ [key]: 1 }).lean();
      res.json(rows.map(clean));
    })
  );

  r.post(
    '/',
    w(async (req, res) => {
      const body = { ...req.body };
      delete body._id;
      if (!body[key] || !String(body[key]).trim()) body[key] = await nextCode(Model, key, prefix);
      if (prep) await prep(body, true);
      const doc = await Model.create(body);
      res.status(201).json(clean(doc));
    })
  );

  r.put(
    '/:id',
    w(async (req, res) => {
      const body = { ...req.body };
      delete body._id;
      delete body[key]; // không đổi khóa chính
      if (prep) await prep(body, false);
      const doc = await Model.findOneAndUpdate({ [key]: req.params.id }, body, { new: true, runValidators: true });
      if (!doc) throw httpErr(404, 'Không tìm thấy bản ghi');
      res.json(clean(doc));
    })
  );

  r.delete(
    '/:id',
    w(async (req, res) => {
      const doc = await Model.findOne({ [key]: req.params.id });
      if (!doc) throw httpErr(404, 'Không tìm thấy bản ghi');
      if (beforeDelete) await beforeDelete(doc, req);
      await doc.deleteOne();
      res.json({ message: 'Đã xóa' });
    })
  );
  return r;
}

router.use(
  '/nxb',
  crud({
    Model: NhaXuatBan,
    key: 'MaNXB',
    prefix: 'NXB',
    search: ['MaNXB', 'TenNXB', 'DiaChi'],
    beforeDelete: async (d) => {
      if (await Sach.exists({ MaNXB: d.MaNXB })) throw httpErr(409, 'Không xóa được: nhà xuất bản này còn sách');
    },
  })
);

router.use(
  '/sach',
  crud({
    Model: Sach,
    key: 'MaSach',
    prefix: 'S',
    search: ['MaSach', 'TenSach', 'NguonGocTacGia'],
    filters: ['MaNXB'],
    prep: async (b) => {
      if (b.MaNXB && !(await NhaXuatBan.exists({ MaNXB: b.MaNXB }))) throw httpErr(400, 'Nhà xuất bản không tồn tại');
      ['DonGia', 'SoQuyen', 'NamXuatBan'].forEach((k) => {
        if (b[k] === '') delete b[k];
      });
    },
    beforeDelete: async (d) => {
      if (await Theo.exists({ MaSach: d.MaSach })) throw httpErr(409, 'Không xóa được: sách đã có phiếu mượn');
    },
  })
);

router.use(
  '/docgia',
  crud({
    Model: DocGia,
    key: 'MaDocGia',
    prefix: 'DG',
    search: ['MaDocGia', 'HoLot', 'Ten', 'DienThoai', 'DiaChi'],
    prep: async (b) => {
      if (b.NgaySinh === '') b.NgaySinh = null;
    },
    beforeDelete: async (d) => {
      if (await Theo.exists({ MaDocGia: d.MaDocGia })) throw httpErr(409, 'Không xóa được: độc giả đã có phiếu mượn');
    },
  })
);

router.use(
  '/nhanvien',
  onlyAdmin,
  crud({
    Model: NhanVien,
    key: 'MSNV',
    prefix: 'NV',
    search: ['MSNV', 'HoTenNV', 'ChucVu', 'SoDienThoai'],
    hide: ['Password'],
    prep: async (b, isNew) => {
      if (b.Password) b.Password = await bcrypt.hash(String(b.Password), 10);
      else if (isNew) throw httpErr(400, 'Thiếu mật khẩu');
      else delete b.Password; // để trống = giữ mật khẩu cũ
    },
    beforeDelete: async (d, req) => {
      if (d.MSNV === req.nv.MSNV) throw httpErr(400, 'Không thể xóa chính tài khoản đang đăng nhập');
    },
  })
);

// ---------- Mượn / trả sách (bảng TheoDoiMuonSach) ----------
function trangThai(p) {
  if (p.NgayTra) return 'Đã trả';
  return Date.now() - new Date(p.NgayMuon).getTime() > HAN * DAY ? 'Quá hạn' : 'Đang mượn';
}

router.get(
  '/muon',
  w(async (req, res) => {
    const rows = await Theo.aggregate([
      { $lookup: { from: 'Sach', localField: 'MaSach', foreignField: 'MaSach', as: 'sach' } },
      { $lookup: { from: 'DocGia', localField: 'MaDocGia', foreignField: 'MaDocGia', as: 'dg' } },
      { $unwind: { path: '$sach', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$dg', preserveNullAndEmptyArrays: true } },
      { $sort: { NgayMuon: -1 } },
    ]);
    let list = rows.map((p) => ({
      _id: p._id,
      MaDocGia: p.MaDocGia,
      HoTen: p.dg ? `${p.dg.HoLot || ''} ${p.dg.Ten || ''}`.trim() : '(đã xóa)',
      MaSach: p.MaSach,
      TenSach: p.sach ? p.sach.TenSach : '(đã xóa)',
      NgayMuon: p.NgayMuon,
      HanTra: new Date(new Date(p.NgayMuon).getTime() + HAN * DAY), // chỉ để hiển thị, không lưu CSDL
      NgayTra: p.NgayTra,
      TrangThai: trangThai(p),
    }));
    const q = (req.query.q || '').trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [p.MaDocGia, p.HoTen, p.MaSach, p.TenSach].some((v) => String(v).toLowerCase().includes(q))
      );
    }
    if (req.query.tt === 'dangmuon') list = list.filter((p) => p.TrangThai !== 'Đã trả');
    if (req.query.tt === 'quahan') list = list.filter((p) => p.TrangThai === 'Quá hạn');
    if (req.query.tt === 'datra') list = list.filter((p) => p.TrangThai === 'Đã trả');
    res.json(list);
  })
);

router.post(
  '/muon',
  w(async (req, res) => {
    const { MaDocGia, MaSach } = req.body || {};
    if (!MaDocGia || !MaSach) throw httpErr(400, 'Chọn độc giả và sách');
    const ngay = req.body.NgayMuon ? new Date(req.body.NgayMuon) : new Date();
    if (isNaN(ngay)) throw httpErr(400, 'Ngày mượn không hợp lệ');

    if (!(await DocGia.exists({ MaDocGia }))) throw httpErr(404, 'Độc giả không tồn tại');
    if (!(await Sach.exists({ MaSach }))) throw httpErr(404, 'Sách không tồn tại');
    if (await Theo.exists({ MaDocGia, MaSach, NgayTra: null })) {
      throw httpErr(409, 'Độc giả này đang mượn quyển sách này, chưa trả');
    }
    // Trừ kho nguyên tử: chỉ trừ khi còn sách
    const s = await Sach.findOneAndUpdate({ MaSach, SoQuyen: { $gt: 0 } }, { $inc: { SoQuyen: -1 } });
    if (!s) throw httpErr(409, 'Sách đã hết, không thể cho mượn');
    try {
      const p = await Theo.create({ MaDocGia, MaSach, NgayMuon: ngay });
      res.status(201).json(p);
    } catch (e) {
      await Sach.updateOne({ MaSach }, { $inc: { SoQuyen: 1 } }); // hoàn kho nếu tạo phiếu lỗi
      throw e;
    }
  })
);

router.post(
  '/muon/:id/tra',
  w(async (req, res) => {
    const p = await Theo.findOneAndUpdate({ _id: req.params.id, NgayTra: null }, { NgayTra: new Date() }, { new: true });
    if (!p) throw httpErr(404, 'Phiếu không tồn tại hoặc đã trả');
    await Sach.updateOne({ MaSach: p.MaSach }, { $inc: { SoQuyen: 1 } });
    res.json(p);
  })
);

router.delete(
  '/muon/:id',
  w(async (req, res) => {
    const p = await Theo.findByIdAndDelete(req.params.id);
    if (!p) throw httpErr(404, 'Phiếu không tồn tại');
    if (!p.NgayTra) await Sach.updateOne({ MaSach: p.MaSach }, { $inc: { SoQuyen: 1 } });
    res.json({ message: 'Đã xóa phiếu' });
  })
);

// ---------- Thống kê ----------
router.get(
  '/thongke',
  w(async (req, res) => {
    const han = new Date(Date.now() - HAN * DAY);
    const tuNgay = new Date();
    tuNgay.setHours(0, 0, 0, 0);
    tuNgay.setDate(tuNgay.getDate() - 6);

    const [sach, docgia, nxb, nhanvien, tongPhieu, dangMuon, quaHan, top, theoNgay] = await Promise.all([
      Sach.countDocuments(),
      DocGia.countDocuments(),
      NhaXuatBan.countDocuments(),
      NhanVien.countDocuments(),
      Theo.countDocuments(),
      Theo.countDocuments({ NgayTra: null }),
      Theo.countDocuments({ NgayTra: null, NgayMuon: { $lt: han } }),
      Theo.aggregate([
        { $group: { _id: '$MaSach', luot: { $sum: 1 } } },
        { $sort: { luot: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'Sach', localField: '_id', foreignField: 'MaSach', as: 's' } },
        { $unwind: '$s' },
        { $project: { _id: 0, MaSach: '$_id', TenSach: '$s.TenSach', luot: 1 } },
      ]),
      Theo.aggregate([
        { $match: { NgayMuon: { $gte: tuNgay } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$NgayMuon' } }, soPhieu: { $sum: 1 } } },
      ]),
    ]);

    const map = Object.fromEntries(theoNgay.map((x) => [x._id, x.soPhieu]));
    const bay = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(tuNgay.getTime() + i * DAY);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      bay.push({ ngay: k, soPhieu: map[k] || 0 });
    }
    res.json({ sach, docgia, nxb, nhanvien, tongPhieu, dangMuon, quaHan, hanNgay: HAN, top, bayNgay: bay });
  })
);

module.exports = router;
