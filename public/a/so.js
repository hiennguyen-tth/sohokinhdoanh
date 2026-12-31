/* Logic của sổ, không đụng giao diện. Một dòng: {id, ngay:'YYYY-MM-DD', dg, nhom, tien, kenh, so, sua} */
(function (g, f) { if (typeof module === 'object') module.exports = f(require('./thue.js')); else g.So = f(g.Thue); })(this, function (Thue) {
  'use strict';
  var KENH = [{ id: 'mat', ten: 'Tiền mặt' }, { id: 'ck', ten: 'Chuyển khoản' }, { id: 'san', ten: 'Sàn online' }];
  var NHOM_ID = Thue.NHOM.map(function (n) { return n.id; });
  function tenKenh(id) { for (var i = 0; i < KENH.length; i++) if (KENH[i].id === id) return KENH[i].ten; return ''; }
  function dinhDang(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function khongDau(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function ngayVn(s) { return s.slice(8) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }

  /* Đọc tiền: 1500000 | 1.500.000 | 1,500,000 | 1.500.000,00 | kèm đ, VND. Không đoán những gì mơ hồ như 1.5 */
  function docTien(v) {
    var s = String(v == null ? '' : v).trim().replace(/[\s\u00a0\u202f]/g, '').replace(/(vnđ|vnd|đồng|đ|₫)$/i, '');
    if (/^\d{1,3}(\.\d{3})+(,0{1,2})?$/.test(s)) s = s.replace(/,0+$/, '').replace(/\./g, '');
    else if (/^\d{1,3}(,\d{3})+(\.0{1,2})?$/.test(s)) s = s.replace(/\.0+$/, '').replace(/,/g, '');
    else s = s.replace(/^(\d+)[.,]0{1,2}$/, '$1');
    if (!/^\d+$/.test(s)) return null;
    var n = Number(s); return n > 0 && n <= Thue.TRAN_TIEN ? n : null;
  }
  function docNgay(v) {
    var s = String(v == null ? '' : v).trim(), m, y, mo, d;
    if ((m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T ].*)?$/.exec(s))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})(?: .*)?$/.exec(s))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[3].length === 2) y += 2000; }
    else return null;
    var t = new Date(Date.UTC(y, mo - 1, d));
    if (y < 2000 || y > 2100 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
    return y + '-' + hai(mo) + '-' + hai(d);
  }
  function docNhom(v) {
    var s = khongDau(v || '').trim(); if (!s) return null;
    for (var i = 0; i < 4; i++) { var n = Thue.NHOM[i]; if (s === n.id || s === khongDau(n.ten) || s === khongDau(n.luat) || s === khongDau(n.ngan)) return n.id; }
    if (/^(ban hang|hang hoa|phan phoi)/.test(s)) return 'hang';
    if (/^(san xuat|van tai|an uong)/.test(s)) return 'sx';
    if (/^dich vu$/.test(s)) return 'dv';
    if (/^khac$/.test(s)) return 'khac';
    return null;
  }
  function docKenh(v) {
    var s = khongDau(v || '').trim(); if (!s) return null;
    if (/^(mat|tien mat|tm|cash)$/.test(s)) return 'mat';
    if (/^(ck|chuyen khoan|ngan hang|bank|qr)$/.test(s)) return 'ck';
    if (/^(san|san online|san tmdt|shopee|lazada|tiktok( shop)?|tiki|sendo)$/.test(s)) return 'san';
    return null;
  }

  var dem = 0;
  function taoId() { return Date.now().toString(36) + '-' + (dem++).toString(36).padStart(4, '0') + '-' + Math.random().toString(36).slice(2, 8); }
  function chu(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n); }
  /* Chuẩn hoá và kiểm một dòng. Trả về dòng sạch hoặc null. */
  function lamSach(r) {
    if (!r || typeof r !== 'object') return null;
    var ngay = docNgay(r.ngay), t = r.tien;
    if (!ngay || !Number.isSafeInteger(t) || t <= 0 || t > Thue.TRAN_TIEN || NHOM_ID.indexOf(r.nhom) < 0) return null;
    return { id: chu(r.id, 60) || taoId(), ngay: ngay, dg: chu(r.dg, 300), nhom: r.nhom, tien: t, kenh: tenKenh(r.kenh) ? r.kenh : 'mat', so: chu(r.so, 40), sua: Number.isFinite(r.sua) ? r.sua : Date.now() };
  }
  function sapXep(ds) { return ds.sort(function (a, b) { return a.ngay < b.ngay ? 1 : a.ngay > b.ngay ? -1 : a.sua < b.sua ? 1 : a.sua > b.sua ? -1 : a.id < b.id ? 1 : -1; }); }

  /* ky: 'nam' | 'q1'..'q4' | 't1'..'t12' | 'h1' | 'h2' */
  function thangCuaKy(ky) {
    if (ky === 'nam') return [1, 12]; var n = +ky.slice(1);
    return ky[0] === 'q' ? [n * 3 - 2, n * 3] : ky[0] === 'h' ? [n * 6 - 5, n * 6] : [n, n];
  }
  function locKy(ds, nam, ky) {
    var k = thangCuaKy(ky), a = nam + '-' + hai(k[0]), b = nam + '-' + hai(k[1]) + '-99';
    return ds.filter(function (r) { return r.ngay >= a && r.ngay <= b; });
  }
  function tim(ds, q) {
    var tu = khongDau(q).split(/\s+/).filter(Boolean); if (!tu.length) return ds;
    return ds.filter(function (r) {
      var s = khongDau(r.dg + ' ' + r.so + ' ' + ngayVn(r.ngay) + ' ' + r.tien + ' ' + dinhDang(r.tien) + ' ' + Thue.nhom(r.nhom).ten + ' ' + tenKenh(r.kenh));
      return tu.every(function (t) { return s.indexOf(t) >= 0; });
    });
  }
  function tong(ds) { var s = 0; for (var i = 0; i < ds.length; i++) s += ds[i].tien; return s; }
  function tongHop(ds, nam) {
    var o = { nam: 0, thang: Array(12).fill(0), quy: [0, 0, 0, 0], nhom: { hang: 0, sx: 0, dv: 0, khac: 0 }, kenh: { mat: 0, ck: 0, san: 0 }, soDong: 0 };
    ds.forEach(function (r) {
      if (+r.ngay.slice(0, 4) !== nam) return; var m = +r.ngay.slice(5, 7) - 1;
      o.nam += r.tien; o.thang[m] += r.tien; o.quy[Math.floor(m / 3)] += r.tien; o.nhom[r.nhom] += r.tien; o.kenh[r.kenh] += r.tien; o.soDong++;
    });
    return o;
  }
  /* ok: dưới 80% | gan: từ 80% | sat: từ 95% đến đúng 1 tỷ | vuot: trên 1 tỷ */
  function mucMoc(t) { var m = Thue.MIEN; return t > m ? 'vuot' : t >= m * .95 ? 'sat' : t >= m * .8 ? 'gan' : 'ok'; }
  function quyVuot(o) { var s = 0; for (var i = 0; i < 4; i++) { s += o.quy[i]; if (s > Thue.MIEN) return i + 1; } return 0; }

  /* Thuế của một quý = thuế luỹ kế đến hết quý trừ thuế luỹ kế đến hết quý trước (chưa vượt 1 tỷ thì bằng 0). */
  function thueKy(ds, nam, ky, thuTu) {
    var k = thangCuaKy(ky); if (ky[0] === 't') return null;
    function den(m) { var t = { hang: 0, sx: 0, dv: 0, khac: 0 }; if (m > 0) locKy(ds, nam, 'nam').forEach(function (r) { if (+r.ngay.slice(5, 7) <= m) t[r.nhom] += r.tien; }); return Thue.nhieuNhom(t, thuTu); }
    var a = den(k[0] - 1), b = den(k[1]), o = { luyKe: b.doanhThu, truoc: a.doanhThu, gtgt: b.gtgt - a.gtgt, tncn: b.tncn - a.tncn, nhom: {} };
    NHOM_ID.forEach(function (id) { o.nhom[id] = { gtgt: b.nhom[id].gtgt - a.nhom[id].gtgt, tncn: b.nhom[id].tncn - a.nhom[id].tncn }; });
    return o;
  }

  /* ---- CSV ---- */
  var COT = ['Ngày', 'Diễn giải', 'Nhóm ngành', 'Số tiền', 'Kênh', 'Số chứng từ'];
  function oCsv(v) { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function raCsv(ds) {
    return '\ufeff' + [COT].concat(ds.map(function (r) { return [ngayVn(r.ngay), r.dg, Thue.nhom(r.nhom).ten, r.tien, tenKenh(r.kenh), r.so]; })).map(function (d) { return d.map(oCsv).join(','); }).join('\r\n') + '\r\n';
  }
  function tachCsv(s) {
    s = s.replace(/^\ufeff/, '').replace(/^sep=.\r?\n/i, '');
    var dau = s.split(/\r?\n/).find(function (x) { return x.trim(); }) || '', ngan = ',', max = -1;
    [',', ';', '\t'].forEach(function (c) { var n = dau.replace(/"[^"]*"/g, '').split(c).length; if (n > max) { max = n; ngan = c; } });
    var ra = [], d = [], o = '', q = false, dong = 1, batDau = 1;
    function hetDong() { d.push(o); o = ''; if (d.some(function (x) { return x.trim(); })) ra.push({ dong: batDau, o: d }); d = []; }
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (c === '\n') dong++;
      if (q) { if (c === '"') { if (s[i + 1] === '"') { o += '"'; i++; } else q = false; } else o += c; }
      else if (c === '"' && o === '') q = true;
      else if (c === ngan) { d.push(o); o = ''; }
      else if (c === '\n') { hetDong(); batDau = dong; }
      else if (c !== '\r') o += c;
    }
    hetDong(); return ra;
  }
  function doanCot(tieuDe) {
    var kq = { ngay: -1, dg: -1, nhom: -1, tien: -1, kenh: -1, so: -1 };
    var mau = { so: /^(so chung tu|so hoa don|ma don|so hieu|ma)/, ngay: /ngay|date|thoi gian/, tien: /so tien|tien|doanh thu|thanh tien|amount|tong/, nhom: /nhom|nganh/, kenh: /kenh|hinh thuc|thanh toan/, dg: /dien giai|noi dung|mo ta|ten hang|ghi chu|description/ };
    tieuDe.forEach(function (t, i) { var s = khongDau(t).trim(); for (var k in mau) if (kq[k] < 0 && mau[k].test(s)) { kq[k] = i; break; } });
    return kq;
  }
  function coTieuDe(o) { return !o.some(function (x) { return docNgay(x); }); }
  function khoaTrung(r) { return r.ngay + '|' + r.tien + '|' + khongDau(r.dg).trim() + '|' + r.so.trim(); }
  /* bang: kết quả tachCsv đã bỏ dòng tiêu đề. Dòng trùng: đã có trong sổ, so theo số lần xuất hiện. */
  function docBang(bang, cot, macDinh, dangCo) {
    var dem = {}; dangCo.forEach(function (r) { var k = khoaTrung(r); dem[k] = (dem[k] || 0) + 1; });
    var kq = { tot: [], loi: [], trung: 0, thieuNhom: 0 };
    function lay(d, k) { return cot[k] >= 0 ? (d.o[cot[k]] || '') : ''; }
    function boNhay(s) { return s.replace(/^'(?=[=+\-@\t])/, ''); }
    bang.forEach(function (d) {
      var ngay = docNgay(lay(d, 'ngay')), tien = docTien(lay(d, 'tien')), sai = [];
      if (!ngay) sai.push('ngày “' + chu(lay(d, 'ngay'), 30) + '” không đọc được');
      if (!tien) sai.push('số tiền “' + chu(lay(d, 'tien'), 30) + '” không đọc được');
      if (sai.length) { kq.loi.push({ dong: d.dong, vi: sai.join(', ') }); return; }
      var nh = docNhom(lay(d, 'nhom')); if (!nh) kq.thieuNhom++;
      var r = lamSach({ ngay: ngay, tien: tien, dg: boNhay(lay(d, 'dg')), nhom: nh || macDinh.nhom, kenh: docKenh(lay(d, 'kenh')) || macDinh.kenh, so: boNhay(lay(d, 'so')) });
      var k = khoaTrung(r); if (dem[k] > 0) { dem[k]--; r.trung = true; kq.trung++; }
      kq.tot.push(r);
    });
    return kq;
  }

  /* ---- Sao lưu ---- */
  function raSaoLuu(ds, ho) { return JSON.stringify({ ung_dung: 'so-ho-kinh-doanh', phien_ban: 1, luc: new Date().toISOString(), ho: ho || {}, dong: ds }); }
  function docSaoLuu(s) {
    var o; try { o = JSON.parse(s); } catch (e) { throw new Error('File này không phải bản sao lưu của sổ (không đọc được nội dung).'); }
    if (!o || o.ung_dung !== 'so-ho-kinh-doanh' || !Array.isArray(o.dong)) throw new Error('File này không phải bản sao lưu của sổ.');
    if (o.phien_ban !== 1) throw new Error('Bản sao lưu này được tạo từ phiên bản mới hơn. Hãy tải lại trang rồi thử lại.');
    var co = {}, ds = [], hong = 0;
    o.dong.forEach(function (r) { var x = lamSach(r); if (!x || co[x.id]) hong++; else { co[x.id] = 1; ds.push(x); } });
    var h = o.ho && typeof o.ho === 'object' ? o.ho : {};
    return { dong: ds, hong: hong, ho: { ten: chu(h.ten, 200), diaChi: chu(h.diaChi, 300), mst: chu(h.mst, 20), diaDiem: chu(h.diaDiem, 300) }, luc: chu(o.luc, 40) };
  }
  /* Gộp theo id: dòng sửa sau thì giữ. */
  function gop(a, b) { var m = {}; a.concat(b).forEach(function (r) { if (!m[r.id] || r.sua > m[r.id].sua) m[r.id] = r; }); return Object.keys(m).map(function (k) { return m[k]; }); }

  /* Đọc gọn số tiền: 1.250.000 -> 1 triệu 250 nghìn */
  function docGon(n) {
    var r = [], a = [[1e9, 'tỷ'], [1e6, 'triệu'], [1e3, 'nghìn'], [1, 'đồng']];
    a.forEach(function (x) { var k = Math.floor(n / x[0]); if (k) r.push(dinhDang(k) + ' ' + x[1]); n -= k * x[0]; });
    return r.join(' ');
  }
  return { KENH: KENH, COT: COT, tenKenh: tenKenh, dinhDang: dinhDang, khongDau: khongDau, ngayVn: ngayVn, docTien: docTien, docNgay: docNgay, docNhom: docNhom, docKenh: docKenh, taoId: taoId, lamSach: lamSach,
    sapXep: sapXep, thangCuaKy: thangCuaKy, locKy: locKy, tim: tim, tong: tong, tongHop: tongHop, mucMoc: mucMoc, quyVuot: quyVuot, thueKy: thueKy, raCsv: raCsv, tachCsv: tachCsv, doanCot: doanCot, coTieuDe: coTieuDe, docBang: docBang,
    raSaoLuu: raSaoLuu, docSaoLuu: docSaoLuu, gop: gop, docGon: docGon };
});
