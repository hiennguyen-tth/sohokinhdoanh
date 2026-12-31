/* Quy tắc thuế hộ kinh doanh 2026, 2027. Tiền là số nguyên đồng, tỷ lệ là phần vạn (100 = 1%).
   Làm tròn: nửa đồng trở lên thì làm tròn lên, từng dòng một. Căn cứ và chỗ chưa chắc: xem README.md. */
(function (g, f) { if (typeof module === 'object') module.exports = f(); else g.Thue = f(); })(this, function () {
  'use strict';
  var TY = 1e9, MIEN = TY, TRAN_TIEN = 9999999999999;
  var NHOM = [
    { id: 'hang', ten: 'Bán hàng hoá', ngan: 'Bán hàng', luat: 'Phân phối, cung cấp hàng hoá', gtgt: 100, tncn: 50 },
    { id: 'sx', ten: 'Sản xuất, vận tải, ăn uống', ngan: 'Sản xuất, ăn uống', luat: 'Sản xuất, vận tải, dịch vụ có gắn với hàng hoá, xây dựng có bao thầu nguyên vật liệu', gtgt: 300, tncn: 150 },
    { id: 'dv', ten: 'Dịch vụ', ngan: 'Dịch vụ', luat: 'Dịch vụ, xây dựng không bao thầu nguyên vật liệu', gtgt: 500, tncn: 200 },
    { id: 'khac', ten: 'Việc khác', ngan: 'Việc khác', luat: 'Hoạt động kinh doanh khác', gtgt: 200, tncn: 100 }
  ];
  function nhom(id) { for (var i = 0; i < 4; i++) if (NHOM[i].id === id) return NHOM[i]; throw new Error('Nhóm lạ: ' + id); }
  function phan(tien, vanPhan) { return Math.floor((tien * vanPhan + 5000) / 10000); }
  function kiem(t) { if (!Number.isSafeInteger(t) || t < 0 || t > TRAN_TIEN) throw new RangeError('Số tiền không hợp lệ'); return t; }

  function tranChon(nam) { return nam >= 2027 ? 10 * TY : 3 * TY; }
  function duocChon(dt, nam) { return dt > MIEN && dt <= tranChon(nam); }
  function suatThuNhap(dt) { return dt <= 3 * TY ? 1500 : dt <= 50 * TY ? 1700 : 2000; }
  function duocGiam30(dt, nam) { return dt <= 10 * TY && (nam === 2026 || nam === 2027); }
  function giam(tncn, dt, nam) { return duocGiam30(dt, nam) ? phan(tncn, 3000) : 0; }
  function tyLeGtgt(id, nam, giam20) { var r = nhom(id).gtgt; return giam20 && nam === 2026 ? r * 8 / 10 : r; }
  function gtgt(dt, id, nam, giam20) { kiem(dt); return dt <= MIEN ? 0 : phan(dt, tyLeGtgt(id, nam, giam20)); }

  /* Cách 1: theo doanh thu. Trả về từng bước để hiện ra màn hình. */
  function theoDoanhThu(dt, id, nam) {
    kiem(dt); var r = nhom(id).tncn, nen = Math.max(0, dt - MIEN), truoc = phan(nen, r), g = giam(truoc, dt, nam);
    return { nen: nen, suat: r, truoc: truoc, giam: g, nop: truoc - g, duoc: dt <= tranChon(nam) };
  }
  /* Cách 2: theo thu nhập. Không trừ 1 tỷ. Lỗ thì thuế bằng 0. */
  function theoThuNhap(dt, chiPhi, nam) {
    kiem(dt); kiem(chiPhi); var r = suatThuNhap(dt), lai = dt - chiPhi, nen = dt <= MIEN ? 0 : Math.max(0, lai), truoc = phan(nen, r), g = giam(truoc, dt, nam);
    return { lai: lai, nen: nen, suat: r, truoc: truoc, giam: g, nop: truoc - g };
  }
  /* Mức lãi mà hai cách ra cùng số thuế. Giảm 30% áp như nhau cho cả hai nên không làm đổi mốc này. */
  function hoaVon(dt, id) { kiem(dt); return Math.floor(Math.max(0, dt - MIEN) * nhom(id).tncn / suatThuNhap(dt) + 0.5); }

  /* Nhiều nhóm ngành: 1 tỷ chỉ trừ một lần cho cả hộ. thuTu là thứ tự nhóm được trừ trước. */
  function nhieuNhom(tong, thuTu) {
    var dt = 0; NHOM.forEach(function (n) { dt += kiem(tong[n.id] || 0); });
    var con = MIEN, kq = { doanhThu: dt, nhom: {}, gtgt: 0, tncn: 0 };
    thuTu.forEach(function (id) {
      var t = tong[id] || 0, tru = Math.min(t, con); con -= tru;
      var o = { doanhThu: t, tru: tru, gtgt: dt <= MIEN ? 0 : phan(t, nhom(id).gtgt), tncn: dt <= MIEN ? 0 : phan(t - tru, nhom(id).tncn) };
      kq.nhom[id] = o; kq.gtgt += o.gtgt; kq.tncn += o.tncn;
    });
    return kq;
  }
  function thuTuSuat(giamDan) { return NHOM.slice().sort(function (a, b) { return giamDan ? b.tncn - a.tncn : a.tncn - b.tncn; }).map(function (n) { return n.id; }); }
  function thuTuTu(id) { return [id].concat(thuTuSuat(true).filter(function (x) { return x !== id; })); }
  /* Khoảng thuế TNCN thấp nhất, cao nhất tuỳ 1 tỷ được trừ ở nhóm nào. */
  function khoangTncn(tong) { return { min: nhieuNhom(tong, thuTuSuat(true)).tncn, max: nhieuNhom(tong, thuTuSuat(false)).tncn }; }

  /* ---- Hạn. Ngày dạng 'YYYY-MM-DD'. ---- */
  function so(n) { return (n < 10 ? '0' : '') + n; }
  function utc(s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]); }
  function conNgay(tu, den) { return Math.round((utc(den) - utc(tu)) / 864e5); }
  function thu(s) { return new Date(utc(s)).getUTCDay(); }
  function hanQuy(nam, q) { return q === 4 ? (nam + 1) + '-01-31' : nam + '-' + ['04-30', '07-31', '10-31'][q - 1]; }
  function dsHan(o) {
    var y = o.nam, ds = [];
    if (o.doanhThu <= MIEN) {
      if (y === 2026 && o.moi === 'h1') ds.push({ ngay: '2026-07-31', viec: 'Thông báo doanh thu 6 tháng đầu năm 2026' });
      ds.push({ ngay: (y + 1) + '-01-31', viec: y === 2026 && o.moi === 'h1' ? 'Thông báo doanh thu 6 tháng cuối năm 2026' : 'Thông báo doanh thu năm ' + y });
    } else {
      if (o.doanhThu > 50 * TY) for (var m = 1; m <= 12; m++) ds.push({ ngay: m === 12 ? (y + 1) + '-01-20' : y + '-' + so(m + 1) + '-20', viec: 'Khai và nộp thuế tháng ' + m + '/' + y });
      else for (var q = 1; q <= 4; q++) ds.push({ ngay: hanQuy(y, q), viec: 'Khai và nộp thuế quý ' + q + '/' + y });
      if (o.thuNhap) ds.push({ ngay: (y + 1) + '-03-31', viec: 'Quyết toán thuế thu nhập cá nhân năm ' + y });
    }
    return ds;
  }
  function hanToi(o) {
    var ds = dsHan(o), i = 0; while (i < ds.length - 1 && ds[i].ngay < o.homNay) i++;
    var h = ds[i], d = thu(h.ngay);
    return { ngay: h.ngay, viec: h.viec, con: conNgay(o.homNay, h.ngay), thu: d, nghi: d === 0 || d === 6 };
  }
  return { TY: TY, MIEN: MIEN, TRAN_TIEN: TRAN_TIEN, NHOM: NHOM, nhom: nhom, phan: phan, tranChon: tranChon, duocChon: duocChon, suatThuNhap: suatThuNhap, duocGiam30: duocGiam30,
    tyLeGtgt: tyLeGtgt, gtgt: gtgt, theoDoanhThu: theoDoanhThu, theoThuNhap: theoThuNhap, hoaVon: hoaVon, nhieuNhom: nhieuNhom, thuTuTu: thuTuTu, khoangTncn: khoangTncn,
    hanQuy: hanQuy, dsHan: dsHan, hanToi: hanToi, conNgay: conNgay, thu: thu };
});
