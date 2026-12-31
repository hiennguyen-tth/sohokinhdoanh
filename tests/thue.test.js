/* Số mong đợi tính tay (phép tính ghi bên cạnh), không lấy từ chính mã đang thử. */
const t = require('node:test'), a = require('node:assert/strict'), T = require('../src/js/thue.js');
const TY = 1000000000;
t('Mốc tham chiếu: bán hàng 1,5 tỷ', () => {
  a.equal(T.gtgt(1500000000, 'hang', 2026), 15000000);
  const r = T.theoDoanhThu(1500000000, 'hang', 2026); a.equal(r.truoc, 2500000); a.equal(r.giam, 750000); a.equal(r.nop, 1750000);
});
t('Điểm bằng nhau: 2 tỷ bán hàng là lãi 33.333.333', () => {
  a.equal(T.theoDoanhThu(2 * TY, 'hang', 2026).truoc, 5000000); a.equal(T.hoaVon(2 * TY, 'hang'), 33333333);
  a.equal(T.theoThuNhap(2 * TY, 2 * TY - 33333333, 2026).truoc, 5000000);
  a.equal(T.hoaVon(2 * TY, 'sx'), 100000000); // 15tr / 15%
  a.equal(T.hoaVon(2 * TY, 'dv'), 133333333); // 20tr / 15%
  a.equal(T.hoaVon(5 * TY, 'hang'), 117647059); // 20tr / 17% = 117.647.058,8
});
t('Bốn nhóm ở 2 tỷ', () => {
  a.deepEqual(['hang', 'sx', 'dv', 'khac'].map(x => T.gtgt(2 * TY, x, 2027)), [20000000, 60000000, 100000000, 40000000]);
  a.deepEqual(['hang', 'sx', 'dv', 'khac'].map(x => T.theoDoanhThu(2 * TY, x, 2027).nop), [3500000, 10500000, 14000000, 7000000]);
});
t('Đúng 1 tỷ thì không nộp, thêm 1 đồng thì GTGT tính trên toàn bộ', () => {
  a.equal(T.gtgt(TY, 'dv', 2026), 0); a.equal(T.theoDoanhThu(TY, 'dv', 2026).nop, 0); a.equal(T.theoThuNhap(TY, 0, 2026).nop, 0); a.equal(T.duocChon(TY, 2026), false);
  a.equal(T.gtgt(TY + 1, 'dv', 2026), 50000000); a.equal(T.theoDoanhThu(TY + 1, 'dv', 2026).truoc, 0); a.equal(T.duocChon(TY + 1, 2026), true); a.equal(T.gtgt(0, 'hang', 2026), 0);
});
t('Mốc 3 tỷ', () => {
  a.equal(T.duocChon(3 * TY, 2026), true); a.equal(T.duocChon(3 * TY + 1, 2026), false); a.equal(T.duocChon(3 * TY + 1, 2027), true);
  a.equal(T.theoThuNhap(3 * TY, 2 * TY, 2026).truoc, 150000000); a.equal(T.theoThuNhap(3 * TY + 1, 2 * TY + 1, 2026).truoc, 170000000);
  a.equal(T.theoDoanhThu(3 * TY, 'hang', 2026).truoc, 10000000);
});
t('Mốc 10 tỷ', () => {
  a.equal(T.duocChon(10 * TY, 2027), true); a.equal(T.duocChon(10 * TY + 1, 2027), false);
  a.equal(T.theoThuNhap(10 * TY, 9 * TY, 2026).nop, 119000000); // 170tr x 70%
  a.equal(T.theoThuNhap(10 * TY + 1, 9 * TY + 1, 2026).nop, 170000000); a.equal(T.theoDoanhThu(10 * TY, 'hang', 2027).nop, 31500000); // 45tr x 70%
  a.equal(T.duocGiam30(5 * TY, 2028), false); a.equal(T.duocGiam30(5 * TY, 2025), false);
});
t('Mốc 50 tỷ', () => {
  a.equal(T.suatThuNhap(50 * TY), 1700); a.equal(T.suatThuNhap(50 * TY + 1), 2000);
  const q = T.dsHan({ doanhThu: 50 * TY, nam: 2026, thuNhap: true }), m = T.dsHan({ doanhThu: 50 * TY + 1, nam: 2026, thuNhap: true });
  a.equal(q.length, 5); a.equal(m.length, 13); a.equal(m[0].ngay, '2026-02-20'); a.equal(m[11].ngay, '2027-01-20'); a.equal(m[12].ngay, '2027-03-31');
});
t('Lỗ thì thuế theo lãi bằng 0, thuế theo doanh thu vẫn có', () => { const r = T.theoThuNhap(2 * TY, 2100000000, 2026); a.equal(r.lai, -100000000); a.equal(r.nop, 0); a.equal(T.theoDoanhThu(2 * TY, 'hang', 2026).nop, 3500000); });
t('Giảm 20% tỷ lệ GTGT chỉ có trong 2026', () => { a.equal(T.gtgt(1500000000, 'hang', 2026, true), 12000000); a.equal(T.gtgt(1500000000, 'dv', 2026, true), 60000000); a.equal(T.gtgt(1500000000, 'hang', 2027, true), 15000000); });
t('Số nguyên đồng, làm tròn nửa lên', () => {
  a.equal(T.gtgt(1234567850, 'hang', 2027), 12345679); // 12.345.678,5
  a.equal(T.theoDoanhThu(1234567899, 'hang', 2026).truoc, 1172839); // 234.567.899 x 0,5% = 1.172.839,495
  a.equal(T.theoDoanhThu(1234567899, 'hang', 2026).giam, 351852); // 351.851,7
  for (let x = TY + 1; x < 9e12; x = x * 3 + 7) for (const n of T.NHOM) { const r = T.theoDoanhThu(x, n.id, 2027); a.ok(Number.isSafeInteger(r.nop) && Number.isSafeInteger(T.gtgt(x, n.id, 2026, true)) && Number.isSafeInteger(T.hoaVon(x, n.id))); }
  // so với BigInt
  for (let x = TY + 1; x < 9e12; x = x * 2 + 3) a.equal(BigInt(T.gtgt(x, 'dv', 2027)), (BigInt(x) * 500n + 5000n) / 10000n);
});
t('Từ chối số sai', () => { for (const x of [-1, 1.5, NaN, 1e13, '5']) a.throws(() => T.gtgt(x, 'hang', 2026)); });
t('Nhiều nhóm: 1 tỷ trừ một lần', () => {
  const s = { hang: 800000000, dv: 700000000 };
  a.deepEqual(T.khoangTncn(s), { min: 2500000, max: 10000000 });
  const r = T.nhieuNhom(s, T.thuTuTu('dv')); a.equal(r.gtgt, 43000000); a.equal(r.nhom.dv.tru + r.nhom.hang.tru, TY); a.equal(r.tncn, 2500000);
  a.deepEqual(T.khoangTncn({ hang: 600000000, dv: 400000000 }), { min: 0, max: 0 }); // đúng 1 tỷ
});
t('Hạn và số ngày còn lại', () => {
  const h = o => T.hanToi(Object.assign({ nam: 2026, homNay: '2026-12-29', doanhThu: 5e8 }, o));
  a.deepEqual(h({}), { ngay: '2027-01-31', viec: 'Thông báo doanh thu năm 2026', con: 33, thu: 0, nghi: true });
  a.equal(h({ moi: 'h1', homNay: '2026-07-31' }).con, 0); a.equal(h({ moi: 'h1' }).viec, 'Thông báo doanh thu 6 tháng cuối năm 2026');
  a.equal(h({ doanhThu: 2e9 }).viec, 'Khai và nộp thuế quý 4/2026'); a.equal(h({ doanhThu: 2e9, homNay: '2026-04-30' }).ngay, '2026-04-30'); a.equal(h({ doanhThu: 2e9, homNay: '2026-05-01' }).ngay, '2026-07-31');
  a.equal(h({ doanhThu: 4e9, thuNhap: true, homNay: '2027-02-01' }).ngay, '2027-03-31'); a.equal(h({ homNay: '2027-02-03' }).con, -3); a.equal(h({ nam: 2027 }).ngay, '2028-01-31');
});
