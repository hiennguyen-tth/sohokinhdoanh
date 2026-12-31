const t = require('node:test'), a = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const S = require('../src/js/so.js'), T = require('../src/js/thue.js'), X = require('../src/js/xlsx.js');
const d = (ngay, tien, nhom = 'hang', kenh = 'mat', dg = '', so = '') => S.lamSach({ ngay, tien, nhom, kenh, dg, so });
t('Đọc tiền', () => {
  for (const [i, o] of [['1500000', 1500000], ['1.500.000', 1500000], ['1,500,000', 1500000], ['1.500.000 đ', 1500000], ['1 500 000', 1500000], ['1.500.000,00', 1500000], ['1,500,000.00', 1500000], ['250000.0', 250000], ['2.000 VNĐ', 2000], ['1.5', null], ['1,5', null], ['-5000', null], ['0', null], ['abc', null], ['', null], ['1.50.000', null], ['99999999999999', null], ['1.500,50', null]]) a.equal(S.docTien(i), o, i);
});
t('Đọc ngày kiểu Việt Nam', () => { for (const [i, o] of [['05/03/2026', '2026-03-05'], ['5-3-26', '2026-03-05'], ['2026-03-05', '2026-03-05'], ['05/03/2026 10:22', '2026-03-05'], ['29/02/2026', null], ['29/02/2028', '2028-02-29'], ['13/13/2026', null], ['', null]]) a.equal(S.docNgay(i), o, i); });
t('Tổng tháng, quý, năm, nhóm, kênh; năm khác không lẫn', () => {
  const r = [d('2026-01-31', 100), d('2026-03-31', 200, 'dv', 'ck'), d('2026-04-01', 400, 'sx', 'san'), d('2026-12-31', 800), d('2027-01-01', 5000), d('2025-12-31', 7000)], o = S.tongHop(r, 2026);
  a.equal(o.nam, 1500); a.deepEqual(o.quy, [300, 400, 0, 800]); a.equal(o.thang[2], 200); a.deepEqual(o.nhom, { hang: 900, sx: 400, dv: 200, khac: 0 }); a.deepEqual(o.kenh, { mat: 900, ck: 200, san: 400 });
  a.equal(S.locKy(r, 2026, 'q1').length, 2); a.equal(S.locKy(r, 2026, 'h2').length, 1); a.equal(S.locKy(r, 2026, 't12').length, 1); a.equal(S.locKy(r, 2026, 'nam').length, 4);
});
t('Mốc cảnh báo', () => { a.deepEqual([799999999, 800000000, 949999999, 950000000, 1000000000, 1000000001].map(S.mucMoc), ['ok', 'gan', 'gan', 'sat', 'sat', 'vuot']); });
t('Tìm không dấu, theo tiền, theo ngày', () => { const r = [d('2026-05-01', 1250000, 'hang', 'mat', 'Bán gạo ST25'), d('2026-05-02', 90000, 'dv', 'ck', 'Sửa quạt')]; a.equal(S.tim(r, 'gao').length, 1); a.equal(S.tim(r, 'GẠO st25').length, 1); a.equal(S.tim(r, '1.250.000').length, 1); a.equal(S.tim(r, '02/05/2026').length, 1); a.equal(S.tim(r, 'gao quat').length, 0); a.equal(S.tim(r, '  ').length, 2); });
t('Thuế quý: vượt ở quý 3 thì tính cộng dồn từ tháng 1, các quý cộng lại bằng cả năm', () => {
  const r = [d('2026-02-01', 400000000), d('2026-05-01', 400000000), d('2026-08-01', 400000000), d('2026-11-01', 300000000)], tt = T.thuTuTu('hang');
  a.equal(S.thueKy(r, 2026, 'q1', tt).gtgt, 0); a.equal(S.thueKy(r, 2026, 'q2', tt).gtgt, 0);
  const q3 = S.thueKy(r, 2026, 'q3', tt); a.equal(q3.gtgt, 12000000); a.equal(q3.tncn, 1000000); a.equal(q3.luyKe, 1200000000);
  const q4 = S.thueKy(r, 2026, 'q4', tt); a.equal(q4.gtgt, 3000000); a.equal(q4.tncn, 1500000);
  const n = S.thueKy(r, 2026, 'nam', tt); a.equal(n.gtgt, 15000000); a.equal(n.tncn, 2500000); a.equal(S.quyVuot(S.tongHop(r, 2026)), 3); a.equal(S.thueKy(r, 2026, 't8', tt), null);
});
t('CSV: ghi rồi đọc lại y nguyên, kể cả ký tự khó và công thức', () => {
  const r = [d('2026-05-01', 1250000, 'hang', 'san', 'Gạo, "loại 1"; ngon', 'HD-01'), d('2026-05-02', 5000, 'sx', 'ck', '=1+1'), d('2026-05-03', 7000, 'dv', 'mat', "-giảm 'x'")];
  const s = S.raCsv(r); a.ok(s.startsWith('\ufeffNgày,')); a.ok(s.includes("'=1+1"));
  const b = S.tachCsv(s), k = S.docBang(b.slice(1), S.doanCot(b[0].o), { nhom: 'khac', kenh: 'mat' }, []); a.equal(k.loi.length, 0);
  a.deepEqual(k.tot.map(x => [x.ngay, x.tien, x.nhom, x.kenh, x.dg, x.so]), r.map(x => [x.ngay, x.tien, x.nhom, x.kenh, x.dg, x.so]));
});
t('CSV: dấu chấm phẩy, xuống dòng trong ô, dòng lỗi có số dòng, dòng trùng', () => {
  const b = S.tachCsv('Ngày bán;Nội dung;Thành tiền;Hình thức\n01/05/2026;"a\nb";1.000.000;Shopee\n\n32/05/2026;x;5;\n02/05/2026;y;1.5;\n01/05/2026;gạo;20000;TM\n01/05/2026;gạo;20000;TM\n'), c = S.doanCot(b[0].o);
  a.deepEqual(c, { ngay: 0, dg: 1, nhom: -1, tien: 2, kenh: 3, so: -1 });
  const k = S.docBang(b.slice(1), c, { nhom: 'sx', kenh: 'mat' }, [d('2026-05-01', 20000, 'hang', 'mat', 'Gạo')]);
  a.equal(k.tot.length, 3); a.deepEqual(k.loi.map(x => x.dong), [5, 6]); a.equal(k.trung, 1); a.equal(k.thieuNhom, 3); a.equal(k.tot[0].kenh, 'san'); a.equal(k.tot[0].dg, 'a b');
});
t('Sao lưu: khứ hồi, file lạ bị từ chối, dòng hỏng bị bỏ, gộp giữ bản mới', () => {
  const r = [d('2026-05-01', 1000), d('2026-05-02', 2000)], k = S.docSaoLuu(S.raSaoLuu(r, { ten: 'Hộ A' })); a.deepEqual(k.dong, r); a.equal(k.ho.ten, 'Hộ A');
  for (const x of ['', '{}', '[]', 'null', '{"ung_dung":"khac","dong":[]}', '{"ung_dung":"so-ho-kinh-doanh","phien_ban":9,"dong":[]}']) a.throws(() => S.docSaoLuu(x));
  const h = JSON.parse(S.raSaoLuu(r)); h.dong.push({ tien: 1.5 }, null, r[0]); a.equal(S.docSaoLuu(JSON.stringify(h)).hong, 3);
  const m = S.gop(r, [{ ...r[0], tien: 9, sua: r[0].sua + 1 }, { ...r[1], tien: 9, sua: r[1].sua - 1 }]); a.deepEqual(m.map(x => x.tien), [9, 2000]);
});
t('Đọc gọn', () => { a.equal(S.docGon(1250000), '1 triệu 250 nghìn'); a.equal(S.docGon(1000000001), '1 tỷ 1 đồng'); });
t('xlsx: openpyxl mở được, đúng kiểu ô, ký tự đặc biệt', () => {
  a.equal(X.crc(Buffer.from('123456789')), 0xCBF43926);
  const f = path.join(os.tmpdir(), 'soho-' + process.pid + '.xlsx');
  fs.writeFileSync(f, X.tao([{ ten: 'Sổ: a/b', rong: [12, 30, 15], tieuDe: 1, hang: [[{ dam: 'Ngày' }, { dam: 'Diễn giải' }], [{ ngay: '2026-12-29' }, ' <b>&"\u0001 =1+1 🐟', 1250000], [null, null, { dam: 9999999999999 }]] }, { ten: 'Hai', rong: [9], hang: [['x']] }]));
  const o = JSON.parse(execFileSync('python3', ['-c', `
import openpyxl,json,sys,zipfile
assert zipfile.ZipFile(sys.argv[1]).testzip() is None
w=openpyxl.load_workbook(sys.argv[1]);s=w.worksheets[0]
print(json.dumps([w.sheetnames,str(s['A2'].value),s['A2'].number_format,s['B2'].value,s['B2'].data_type,s['C2'].value,s['C3'].value,s['A1'].font.b,s.freeze_panes]))`, f]));
  a.deepEqual(o, [['Sổ  a b', 'Hai'], '2026-12-29 00:00:00', 'dd/mm/yyyy', ' <b>&" =1+1 🐟', 's', 1250000, 9999999999999, true, 'A2']); fs.unlinkSync(f);
});
