(function () {
  'use strict';
  var $ = U.$, $$ = U.$$, el = U.el, f = $('#nhap'), hn = U.homNay(), ds = [], suaId = null, hien = 100, LO = 100;
  var S = { nam: +hn.slice(0, 4), ky: 't' + (+hn.slice(5, 7)), q: '' };
  var tien = $('#n-tien'), ngay = $('#n-ngay');

  /* ---------- đọc, ghi ---------- */
  function loiGhi(e) { U.bao('Chưa lưu được: ' + (e && e.name === 'QuotaExceededError' ? 'bộ nhớ máy đã đầy. Hãy sao lưu rồi xoá bớt ảnh, file trên máy.' : 'trình duyệt từ chối ghi. Hãy sao lưu ngay và tải lại trang.'), null, null, 12000); }
  function ghi(them, xoa, thay) {
    return Kho.ghi(them, xoa, thay).then(function () {
      var m = new Map(); if (!thay) ds.forEach(function (r) { m.set(r.id, r); }); (xoa || []).forEach(function (i) { m.delete(i); }); (them || []).forEach(function (r) { m.set(r.id, r); });
      ds = So.sapXep(Array.from(m.values()));
      Kho.nhoLai('doi', (Kho.nhoLai('doi') || 0) + (them || []).length + (xoa || []).length); ve();
      if (navigator.storage && navigator.storage.persist && !Kho.nhoLai('giu')) { Kho.nhoLai('giu', 1); navigator.storage.persist().catch(function () {}); }
    });
  }
  function tai() { return Kho.tatCa().then(function (x) { ds = So.sapXep(x.map(So.lamSach).filter(Boolean)); ve(); }); }

  /* ---------- vẽ ---------- */
  function tenKy(k, y) { return k === 'nam' ? 'Năm ' + y : k[0] === 'q' ? 'Quý ' + k.slice(1) + '/' + y : 'Tháng ' + k.slice(1) + '/' + y; }
  function ve() {
    var o = So.tongHop(ds, S.nam), ns = {}; ds.forEach(function (r) { ns[r.ngay.slice(0, 4)] = 1; }); [2026, 2027, +hn.slice(0, 4), S.nam].forEach(function (y) { ns[y] = 1; });
    U.dat($('#s-nam'), Object.keys(ns).sort().reverse().map(function (y) { return el('option', { value: y }, 'Năm ' + y); })); $('#s-nam').value = S.nam; $('#s-ky').value = S.ky;
    veMoc(o); veTong(o); veDs(); veNhac();
  }
  function veMoc(o) {
    var m = So.mucMoc(o.nam), c = Thue.MIEN - o.nam, q = So.quyVuot(o);
    $('#m-tong').textContent = U.dong(o.nam); $('#m-nhan').textContent = 'Doanh thu năm ' + S.nam;
    $('#m-thanh').style.width = Math.min(100, o.nam / Thue.MIEN * 100) + '%'; $('#moc').dataset.muc = m;
    $('#m-pt').textContent = m === 'vuot' ? 'Đã vượt mốc 1 tỷ ' + U.dong(-c) : c === 0 ? 'Đúng 1 tỷ, chưa vượt' : 'Còn ' + U.dong(c) + ' nữa là tới mốc 1 tỷ';
    U.dat($('#m-canh'), m === 'ok' ? null : el('p', { class: 'canh' }, m === 'gan' ? 'Sắp tới mốc 1 tỷ. Vượt mốc là phải khai thuế từ quý đó và dùng hoá đơn điện tử, nên chuẩn bị dần.' : m === 'sat' ? 'Rất sát mốc 1 tỷ. Chỉ cần vượt là phải khai thuế từ quý đó và đăng ký hoá đơn điện tử.' :
      'Sổ vượt 1 tỷ trong quý ' + q + '. Phải khai thuế từ quý này, tính trên doanh thu cộng dồn từ tháng 1. Hạn tờ khai quý ' + q + ': ' + So.ngayVn(Thue.hanQuy(S.nam, q)) + '. ', m === 'vuot' ? el('a', { href: '/so-sanh-thue/?dt=' + o.nam + '&nam=' + Math.min(2027, Math.max(2026, S.nam)) + '&nhom=' + Thue.NHOM.slice().sort(function (a, b) { return o.nhom[b.id] - o.nhom[a.id]; })[0].id }, 'So sánh hai cách tính thuế') : null));
  }
  function veTong(o) {
    var th = []; for (var q = 0; q < 4; q++) {
      for (var i = q * 3; i < q * 3 + 3; i++) th.push(hangTong('Tháng ' + (i + 1), o.thang[i], 't' + (i + 1)));
      th.push(hangTong('Quý ' + (q + 1), o.quy[q], 'q' + (q + 1), 'quy'));
    }
    U.dat($('#tong-than'), th, hangTong('Cả năm', o.nam, 'nam', 'nam'));
    U.dat($('#tong-nhom'), Thue.NHOM.filter(function (n) { return o.nhom[n.id]; }).map(function (n) { return el('li', {}, el('span', {}, n.ten), el('strong', {}, U.dong(o.nhom[n.id]))); }), So.KENH.filter(function (k) { return o.kenh[k.id]; }).map(function (k, i) { return el('li', { class: i ? null : 'ngat' }, el('span', {}, k.ten), el('strong', {}, U.dong(o.kenh[k.id]))); }));
    $('#tong-td').textContent = 'Tổng năm ' + S.nam;
  }
  function hangTong(t, n, ky, c) { var b = el('button', { type: 'button', 'data-ky': ky, 'aria-pressed': S.ky === ky ? 'true' : 'false' }, el('span', {}, t), el('span', { class: n ? 'n' : 'n khong' }, n ? U.so(n) : '0')); return el('li', { class: c }, b); }
  function loc() { return So.tim(So.locKy(ds, S.nam, S.ky), S.q); }
  function veDs() {
    var r = loc(), t = So.tong(r), h = $('#ds');
    U.dat($('#ds-tong'), el('span', {}, tenKy(S.ky, S.nam) + (S.q ? ', tìm “' + S.q + '”' : '') + ': ' + U.so(r.length) + ' dòng'), el('strong', {}, U.dong(t)));
    if (!r.length) { U.dat(h, el('p', { class: 'cho' }, S.q ? 'Không có dòng nào khớp. Thử từ khác hoặc chọn “Cả năm”.' : ds.length ? 'Kỳ này chưa có dòng nào.' : 'Sổ còn trống. Ghi dòng đầu tiên ở ô “Ghi doanh thu”, hoặc bấm “Ghi gộp theo tháng” nếu bạn chỉ có con số từng tháng.')); $('#them-nua').hidden = true; return; }
    var cu = null, ul = null, ra = [], tn = {}; r.forEach(function (x) { tn[x.ngay] = (tn[x.ngay] || 0) + x.tien; });
    r.slice(0, hien).forEach(function (x) {
      if (x.ngay !== cu) { cu = x.ngay; ul = el('ul'); ra.push(el('section', {}, el('h3', {}, el('span', {}, (x.ngay === hn ? 'Hôm nay, ' : '') + So.ngayVn(x.ngay)), el('span', {}, U.dong(tn[x.ngay]))), ul)); }
      ul.append(el('li', { 'data-id': x.id }, el('button', { type: 'button', class: 'dong', 'data-sua': x.id, 'aria-label': 'Sửa: ' + (x.dg || Thue.nhom(x.nhom).ten) + ', ' + U.dong(x.tien) }, el('span', { class: 'dg' }, x.dg || Thue.nhom(x.nhom).ten), el('span', { class: 't' }, U.so(x.tien)), el('span', { class: 'phu' }, Thue.nhom(x.nhom).ngan + ', ' + So.tenKenh(x.kenh).toLowerCase() + (x.so ? ', số ' + x.so : ''))),
        el('button', { type: 'button', class: 'xoa', 'data-xoa': x.id, 'aria-label': 'Xoá: ' + (x.dg || Thue.nhom(x.nhom).ten) + ', ' + U.dong(x.tien) }, bieu('xoa'))));
    });
    U.dat(h, ra); var con = r.length - hien; $('#them-nua').hidden = con <= 0; $('#them-nua').textContent = 'Xem thêm ' + Math.min(LO, con) + ' dòng (còn ' + U.so(con) + ')';
  }
  function bieu(t) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + t); s.append(u); s.setAttribute('aria-hidden', 'true'); return s; }
  function veNhac() {
    var doi = Kho.nhoLai('doi') || 0, luc = Kho.nhoLai('luu'), k = Kho.kieu(), n = $('#nhac');
    $('#luu-luc').textContent = luc ? 'Lần sao lưu gần nhất: ' + So.ngayVn(luc) + (doi ? ', từ đó có ' + U.so(doi) + ' thay đổi.' : '.') : ds.length ? 'Chưa sao lưu lần nào.' : '';
    if (k === 'nho') { n.hidden = false; U.dat(n, el('b', {}, 'Trình duyệt này không cho lưu. '), 'Có thể bạn đang mở ẩn danh. Đóng trang là mất sổ. Hãy mở bằng Chrome hoặc Safari ở chế độ thường.'); return; }
    var qua = luc ? Thue.conNgay(luc, hn) : 0; n.hidden = !(ds.length && (doi >= 30 || (doi > 0 && qua >= 7)));
    if (!n.hidden) { var b = el('button', { type: 'button', class: 'nut' }, 'Sao lưu ngay'); b.onclick = saoLuu; U.dat(n, el('span', {}, U.so(doi) + ' thay đổi chưa sao lưu. Sổ chỉ nằm trong trình duyệt này; xoá dữ liệu duyệt web là mất.'), b); }
  }

  /* ---------- ghi, sửa, xoá ---------- */
  function veNgay() { $$('[data-ngay]').forEach(function (b) { b.setAttribute('aria-pressed', ngay.value === lui(+b.dataset.ngay) ? 'true' : 'false'); }); }
  function lui(n) { var d = new Date(hn + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }
  function loi(o, chu) { var p = $('#' + o.id + '-loi'); p.textContent = chu || ''; p.hidden = !chu; if (chu) o.setAttribute('aria-invalid', 'true'); else o.removeAttribute('aria-invalid'); }
  function doiTien() { var t = U.tien(tien); $('#n-doc').textContent = t ? So.docGon(t) : ''; loi(tien); }
  function thoiSua() { suaId = null; f.reset(); macDinh(); $('#n-td').textContent = 'Ghi doanh thu'; $('#n-luu').textContent = 'Ghi vào sổ'; $('#n-huy').hidden = true; f.classList.remove('sua'); doiTien(); loi(ngay); }
  function macDinh() { ngay.value = hn; f.nhom.value = Kho.nhoLai('nhom') || 'hang'; f.kenh.value = Kho.nhoLai('kenh') || 'mat'; veNgay(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var t = U.tien(tien), n = So.docNgay(ngay.value);
    if (!t) { loi(tien, 'Chưa có số tiền.'); tien.focus(); return; }
    if (!n) { loi(ngay, 'Ngày chưa đúng.'); ngay.focus(); return; }
    var r = So.lamSach({ id: suaId, ngay: n, dg: f.dg.value, nhom: f.nhom.value, tien: t, kenh: f.kenh.value, so: f.so.value }), la = !!suaId;
    S.nam = +n.slice(0, 4); var k = So.thangCuaKy(S.ky), m = +n.slice(5, 7); if (m < k[0] || m > k[1]) S.ky = 't' + m; if (S.q && !So.tim([r], S.q).length) { S.q = ''; $('#s-q').value = ''; }
    ghi([r]).then(function () {
      Kho.nhoLai('nhom', r.nhom); Kho.nhoLai('kenh', r.kenh); thoiSua(); if (!la) ngay.value = n; veNgay();
      U.bao((la ? 'Đã sửa thành ' : 'Đã ghi ') + U.dong(t) + (n > hn ? '. Lưu ý: ngày này ở tương lai.' : ''));
      if (la) { var x = $('[data-sua="' + CSS.escape(r.id) + '"]'); if (x) x.focus(); } else tien.focus({ preventScroll: true });
    }).catch(loiGhi);
  });
  U.oTien(tien, doiTien);
  $('#n-000').onclick = function () { var t = U.tien(tien); if (t && t < 1e10) { tien.value = U.so(t * 1000); doiTien(); } tien.focus(); };
  $$('[data-ngay]').forEach(function (b) { b.onclick = function () { ngay.value = lui(+b.dataset.ngay); loi(ngay); veNgay(); }; });
  ngay.addEventListener('change', function () { loi(ngay); veNgay(); }); $('#n-huy').onclick = thoiSua;
  $('#ds').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var id = b.dataset.sua || b.dataset.xoa, r = ds.find(function (x) { return x.id === id; }); if (!r) return;
    if (b.dataset.sua) {
      suaId = id; ngay.value = r.ngay; tien.value = U.so(r.tien); f.dg.value = r.dg; f.nhom.value = r.nhom; f.kenh.value = r.kenh; f.so.value = r.so; $('#n-them').open = !!r.so; doiTien(); veNgay(); loi(ngay);
      $('#n-td').textContent = 'Sửa dòng ngày ' + So.ngayVn(r.ngay); $('#n-luu').textContent = 'Lưu thay đổi'; $('#n-huy').hidden = false; f.classList.add('sua'); f.scrollIntoView({ block: 'start' }); tien.focus({ preventScroll: true });
    } else ghi([], [id]).then(function () { if (suaId === id) thoiSua(); U.bao('Đã xoá ' + U.dong(r.tien), 'Hoàn tác', function () { ghi([r]).then(function () { U.bao('Đã khôi phục ' + U.dong(r.tien)); }).catch(loiGhi); }, 10000); var x = $('#ds .dong'); if (x) x.focus({ preventScroll: true }); }).catch(loiGhi);
  });

  /* ---------- lọc ---------- */
  function datKy(k) { S.ky = k; hien = LO; ve(); }
  $('#s-nam').onchange = function () { S.nam = +this.value; hien = LO; ve(); }; $('#s-ky').onchange = function () { datKy(this.value); };
  var hoan; $('#s-q').oninput = function () { var v = this.value.trim(); clearTimeout(hoan); hoan = setTimeout(function () { S.q = v; hien = LO; veDs(); }, 120); };
  $('#them-nua').onclick = function () { var n = hien; hien += LO; veDs(); var x = $$('#ds .dong')[n]; if (x) x.focus({ preventScroll: true }); };
  $('#tong').addEventListener('click', function (e) { var b = e.target.closest('[data-ky]'); if (b) { datKy(b.dataset.ky); $('#cuon-ds').scrollIntoView({ block: 'start' }); } });

  /* ---------- file ---------- */
  function luuFile(ten, dl, kieu) { var a = el('a', { href: URL.createObjectURL(new Blob([dl], { type: kieu })), download: ten }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
  function tenFile(d) { return 'so-doanh-thu-' + (S.ky === 'nam' ? '' : S.ky + '-') + S.nam + '.' + d; }
  function dongKy() { return So.locKy(ds, S.nam, S.ky).slice().reverse(); }
  function saoLuu() { luuFile('sao-luu-so-' + hn + '.json', So.raSaoLuu(ds, Kho.ho()), 'application/json'); Kho.nhoLai('luu', hn); Kho.nhoLai('doi', 0); veNhac(); U.bao('Đã tạo file sao lưu. Gửi file này vào Zalo, email hoặc Drive của bạn để giữ.', null, null, 9000); }
  function trong(r) { if (r.length) return false; U.bao('Không có dòng nào trong ' + tenKy(S.ky, S.nam).toLowerCase() + ' để xuất.'); return true; }
  $('#x-luu').onclick = saoLuu;
  $('#x-csv').onclick = function () { var r = dongKy(); if (!trong(r)) luuFile(tenFile('csv'), So.raCsv(r), 'text/csv;charset=utf-8'); };
  $('#x-xlsx').onclick = function () {
    var r = dongKy(), o = So.tongHop(ds, S.nam), D = function (x) { return { dam: x }; }; if (trong(r)) return;
    var a = [So.COT.map(D)].concat(r.map(function (x) { return [{ ngay: x.ngay }, x.dg, Thue.nhom(x.nhom).ten, x.tien, So.tenKenh(x.kenh), x.so]; })); a.push([D('Tổng cộng'), null, null, D(So.tong(r))]);
    var b = [[D('Kỳ'), D('Doanh thu ' + S.nam)]]; o.thang.forEach(function (t, i) { b.push(['Tháng ' + (i + 1), t]); if (i % 3 === 2) b.push([D('Quý ' + (i + 1) / 3), D(o.quy[(i + 1) / 3 - 1])]); }); b.push([D('Cả năm'), D(o.nam)]);
    var c = [[D('Nhóm ngành, cả năm ' + S.nam), D('Doanh thu')]].concat(Thue.NHOM.map(function (n) { return [n.luat, o.nhom[n.id]]; }), [[null], [D('Kênh'), D('Doanh thu')]], So.KENH.map(function (k) { return [k.ten, o.kenh[k.id]]; }));
    luuFile(tenFile('xlsx'), Xlsx.tao([{ ten: 'Sổ doanh thu', rong: [12, 44, 28, 18, 16, 16], tieuDe: 1, hang: a }, { ten: 'Theo tháng', rong: [14, 22], tieuDe: 1, hang: b }, { ten: 'Theo nhóm và kênh', rong: [60, 20], tieuDe: 1, hang: c }]), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };

  /* ---------- hộp thoại ---------- */
  $$('dialog [data-dong]').forEach(function (b) { b.onclick = function () { b.closest('dialog').close(); }; });
  function docFile(o, xong) { var x = o.files[0]; o.value = ''; if (!x) return; if (x.size > 3e7) { U.bao('File quá lớn (trên 30 MB).'); return; } x.arrayBuffer().then(function (b) { try { xong(b, x.name); } catch (e) { U.bao(e.message, null, null, 9000); } }, function () { U.bao('Không đọc được file.'); }); }
  function giaiMa(b) { var s = new TextDecoder('utf-8').decode(b); return s.indexOf('\ufffd') < 0 ? s : new TextDecoder(new Uint8Array(b)[0] === 255 ? 'utf-16le' : 'windows-1258').decode(b); }

  /* nhập CSV */
  var csv = null;
  $('#f-csv').onchange = function () { docFile(this, function (b, ten) {
    if (/\.xlsx?$/i.test(ten)) throw new Error('Đây là file Excel. Trong Excel, chọn Lưu thành, kiểu “CSV UTF-8”, rồi nhập file đó.');
    var bang = So.tachCsv(giaiMa(b)); if (!bang.length) throw new Error('File không có dòng nào.');
    var tieu = So.coTieuDe(bang[0].o); csv = { ten: ten, dau: bang[0].o, bang: tieu ? bang.slice(1) : bang, tieu: tieu };
    var cot = tieu ? So.doanCot(bang[0].o) : { ngay: 0, dg: 1, nhom: 2, tien: 3, kenh: 4, so: 5 };
    $$('[data-cot]').forEach(function (s) { U.dat(s, el('option', { value: -1 }, 'Không có'), csv.dau.map(function (t, i) { return el('option', { value: i }, 'Cột ' + (i + 1) + ': ' + (t.trim() || 'trống').slice(0, 28)); })); s.value = cot[s.dataset.cot] < csv.dau.length ? cot[s.dataset.cot] : -1; });
    $('#c-cot').open = +$('#c-1').value < 0 || +$('#c-2').value < 0; xemCsv(); $('#d-csv').showModal();
  }); };
  function xemCsv() {
    var cot = {}; $$('[data-cot]').forEach(function (s) { cot[s.dataset.cot] = +s.value; });
    var k = csv.kq = So.docBang(csv.bang, cot, { nhom: $('#c-nhom').value, kenh: 'mat' }, ds), v = $('#c-xem'), bo = $('#c-trung').checked, ghiVao = k.tot.filter(function (r) { return !(bo && r.trung); }); csv.ghi = ghiVao;
    $('#o-trung').hidden = !k.trung; $('#c-trungso').textContent = 'Bỏ qua ' + U.so(k.trung) + ' dòng đã có trong sổ';
    U.dat(v, el('p', {}, el('b', {}, U.so(ghiVao.length) + ' dòng sẽ được ghi'), ', tổng ' + U.dong(So.tong(ghiVao)) + '.' + (k.loi.length ? ' ' + U.so(k.loi.length) + ' dòng bị bỏ vì lỗi.' : '')), k.thieuNhom ? el('p', { class: 'goi' }, U.so(k.thieuNhom) + ' dòng không rõ nhóm ngành, sẽ ghi vào nhóm chọn ở trên.') : null,
      ghiVao.length ? el('div', { class: 'cuon', tabindex: '0', role: 'region', 'aria-label': 'Xem trước' }, el('table', { class: 'bang' }, el('thead', {}, el('tr', {}, ['Ngày', 'Diễn giải', 'Nhóm', 'Số tiền', 'Kênh'].map(function (x) { return el('th', { scope: 'col' }, x); }))), el('tbody', {}, ghiVao.slice(0, 8).map(function (r) { return el('tr', {}, el('td', {}, So.ngayVn(r.ngay)), el('td', {}, r.dg), el('td', {}, Thue.nhom(r.nhom).ngan), el('td', { class: 'so' }, U.so(r.tien)), el('td', {}, So.tenKenh(r.kenh))); })))) : null,
      ghiVao.length > 8 ? el('p', { class: 'goi' }, 'Đang hiện 8 dòng đầu. Ngày đọc theo kiểu ngày/tháng/năm, kiểm lại giúp nhé.') : null,
      k.loi.length ? el('details', { class: 'loi-ds' }, el('summary', {}, 'Xem dòng lỗi'), el('ul', {}, k.loi.slice(0, 50).map(function (x) { return el('li', {}, 'Dòng ' + x.dong + ': ' + x.vi); }))) : null);
    $('#c-ghi').disabled = !ghiVao.length; $('#c-ghi').textContent = 'Ghi ' + U.so(ghiVao.length) + ' dòng';
  }
  $('#d-csv').addEventListener('change', xemCsv);
  $('#c-ghi').onclick = function () {
    var r = csv.ghi.map(function (x) { return So.lamSach(x); }); if (!r.length) return; $('#c-ghi').disabled = true;
    ghi(r).then(function () { $('#d-csv').close(); S.nam = +r[r.length - 1].ngay.slice(0, 4); S.q = $('#s-q').value = ''; datKy('nam'); U.bao('Đã ghi ' + U.so(r.length) + ' dòng.', 'Hoàn tác', function () { ghi([], r.map(function (x) { return x.id; })).catch(loiGhi); }, 12000); }).catch(function (e) { $('#c-ghi').disabled = false; loiGhi(e); });
  };

  /* khôi phục */
  var kp = null;
  $('#f-json').onchange = function () { docFile(this, function (b) { kp = So.docSaoLuu(giaiMa(b)); $('#k-noi').textContent = 'File có ' + U.so(kp.dong.length) + ' dòng, tổng ' + U.dong(So.tong(kp.dong)) + '. Sổ trên máy đang có ' + U.so(ds.length) + ' dòng.' + (kp.hong ? ' Bỏ ' + kp.hong + ' dòng hỏng.' : ''); $('#k-thay').disabled = !kp.dong.length; $('#d-json').showModal(); }); };
  function khoiPhuc(thay) {
    var cu = ds.slice(), hoCu = Kho.ho(), moi = thay ? kp.dong : So.gop(ds, kp.dong);
    ghi(moi, [], true).then(function () { if (kp.ho.ten || thay) Kho.ho(kp.ho); $('#d-json').close(); if (ds[0]) S.nam = +ds[0].ngay.slice(0, 4); datKy('nam'); U.bao('Đã khôi phục. Sổ có ' + U.so(ds.length) + ' dòng.', 'Hoàn tác', function () { Kho.ho(hoCu); ghi(cu, [], true).catch(loiGhi); }, 15000); }).catch(loiGhi);
  }
  $('#k-gop').onclick = function () { khoiPhuc(false); }; $('#k-thay').onclick = function () { khoiPhuc(true); };

  /* ghi gộp theo tháng */
  var gt = $('#g-thang');
  for (var i = 1; i <= 12; i++) { gt.append(el('div', {}, el('label', { for: 'g-' + i }, 'Tháng ' + i), el('input', { id: 'g-' + i, inputmode: 'numeric', autocomplete: 'off', class: 'tien' }), el('small', { id: 'g-co-' + i }))); U.oTien($('#g-' + i), congGop); }
  function congGop() { var t = 0, n = 0; for (var i = 1; i <= 12; i++) { var v = U.tien($('#g-' + i)); if (v) { t += v; n++; } } $('#g-cong').textContent = n ? n + ' tháng, cộng ' + U.dong(t) : ''; $('#g-ghi').disabled = !n; }
  $('#x-gop').onclick = function () { $('#g-nam').value = S.nam; $('#g-nhom').value = Kho.nhoLai('nhom') || 'hang'; veGop(); $('#d-gop').showModal(); };
  $('#g-nam').onchange = veGop;
  function veGop() { var o = So.tongHop(ds, +$('#g-nam').value); for (var i = 1; i <= 12; i++) { var x = $('#g-' + i), sau = $('#g-nam').value + '-' + (i < 10 ? '0' : '') + i > hn.slice(0, 7); x.disabled = sau; if (sau) x.value = ''; $('#g-co-' + i).textContent = o.thang[i - 1] ? 'Sổ đã có ' + U.so(o.thang[i - 1]) : ''; } congGop(); }
  $('#g-ghi').onclick = function () {
    var y = +$('#g-nam').value, r = []; for (var i = 1; i <= 12; i++) { var t = U.tien($('#g-' + i)); if (!t) continue; var c = new Date(Date.UTC(y, i, 0)).toISOString().slice(0, 10); r.push(So.lamSach({ ngay: c > hn ? hn : c, dg: 'Doanh thu tháng ' + i + ' (ghi gộp)', nhom: $('#g-nhom').value, tien: t, kenh: $('#g-kenh').value })); }
    ghi(r).then(function () { $('#d-gop').close(); $$('#g-thang input').forEach(function (x) { x.value = ''; }); S.nam = y; S.q = $('#s-q').value = ''; datKy('nam'); U.bao('Đã ghi ' + r.length + ' dòng gộp theo tháng.', 'Hoàn tác', function () { ghi([], r.map(function (x) { return x.id; })).catch(loiGhi); }, 12000); }).catch(loiGhi);
  };

  /* ---------- in ---------- */
  var HO = ['ten', 'diaChi', 'mst', 'diaDiem'];
  $('#x-in').onclick = function () {
    var h = Kho.ho(); HO.forEach(function (k) { $('#i-' + k).value = h[k] || ''; }); $('#i-ky').value = S.ky;
    var o = So.tongHop(ds, S.nam); $('#d-in').querySelector('[value=' + (o.nam > Thue.MIEN ? 'S2a' : 'S1a') + ']').checked = true; $('#i-gop').checked = So.locKy(ds, S.nam, S.ky).length > 400; $('#i-nam').textContent = 'năm ' + S.nam; veIn(); $('#d-in').showModal();
  };
  $('#d-in').addEventListener('change', veIn);
  function chonIn() { var o = {}, h = {}; HO.forEach(function (k) { h[k] = $('#i-' + k).value.trim(); }); o.ho = h; o.mau = $('#d-in input[name=mau]:checked').value; o.ky = $('#i-ky').value; o.gop = $('#i-gop').checked; o.tru = $('#i-tru').value; return o; }
  function coNhom(y) { var t = So.tongHop(ds, y).nhom; return Thue.NHOM.filter(function (n) { return t[n.id] > 0; }); }
  function veIn() {
    var o = chonIn(), t = So.tongHop(ds, S.nam), g = coNhom(S.nam), thue = o.mau === 'S2a' && t.nam > Thue.MIEN && t.nam <= Thue.tranChon(S.nam) && o.ky[0] !== 't', c = [];
    if (o.mau === 'S1a' && t.nam > Thue.MIEN) c.push('Doanh thu năm đã vượt 1 tỷ. S1a chỉ dành cho hộ không phải nộp thuế, bạn cần S2a hoặc bộ S2b đến S2e.');
    if (o.mau === 'S2a' && t.nam <= Thue.MIEN) c.push('Doanh thu năm chưa vượt 1 tỷ nên các dòng thuế bằng 0. Mẫu hợp với bạn lúc này là S1a.');
    if (o.mau === 'S2a' && t.nam > Thue.tranChon(S.nam)) c.push('Doanh thu trên ' + (S.nam >= 2027 ? '10' : '3') + ' tỷ không được tính TNCN theo doanh thu, nên dòng thuế để trống. Bạn cần bộ sổ S2b đến S2e.');
    if (o.mau === 'S2a' && o.ky[0] === 't' && t.nam > Thue.MIEN) c.push('Thuế khai theo quý, nên sổ in theo tháng để trống dòng thuế.');
    $('#o-tru').hidden = !(thue && g.length > 1); var cu = $('#i-tru').value; U.dat($('#i-tru'), el('option', { value: '' }, 'Chưa rõ, để trống dòng thuế TNCN'), g.map(function (n) { return el('option', { value: n.id }, n.ten); })); if (g.some(function (n) { return n.id === cu; })) $('#i-tru').value = cu;
    if (thue && g.length > 1) { var k = Thue.khoangTncn(t.nhom); $('#i-khoang').textContent = 'Cả hộ chỉ được trừ 1 tỷ một lần. Tuỳ trừ ở nhóm nào, thuế TNCN cả năm từ ' + U.dong(k.min) + ' đến ' + U.dong(k.max) + ' (trước giảm 30%). Chúng tôi chưa xác minh được quy tắc chọn nhóm, hãy hỏi cơ quan thuế.'; }
    U.dat($('#i-canh'), c.map(function (x) { return el('p', { class: 'canh' }, x); }));
  }
  function gopNgay(r) { var m = new Map(); r.forEach(function (x) { m.set(x.ngay, (m.get(x.ngay) || 0) + x.tien); }); return Array.from(m, function (x) { return { ngay: x[0], tien: x[1], dg: 'Doanh thu bán hàng trong ngày', so: '' }; }); }
  function kyIn(ky) { return ky === 'nam' ? 'Năm ' + S.nam : tenKy(ky, S.nam); }
  function toIn(o) {
    var r = So.locKy(ds, S.nam, o.ky).slice().reverse(), h = o.ho, s2 = o.mau === 'S2a', c = function (v) { return v || '.'.repeat(48); }, t = So.tongHop(ds, S.nam), g = coNhom(S.nam), than = [], ghi = [];
    function hang(ch, cl) { return el('tr', { class: cl }, ch); } function td(v, cl, sp) { return el('td', { class: cl, colspan: sp }, v); }
    if (!s2) { (o.gop ? gopNgay(r) : r).forEach(function (x) { than.push(hang([td(So.ngayVn(x.ngay), 'g'), td(x.dg || Thue.nhom(x.nhom).luat), td(U.so(x.tien), 'so')])); }); than.push(hang([td(''), td('Tổng cộng', 'g'), td(U.so(So.tong(r)), 'so')], 'cong')); }
    else {
      var tinh = o.ky[0] !== 't' && t.nam <= Thue.tranChon(S.nam), biet = g.length < 2 || !!o.tru, k = tinh ? So.thueKy(ds, S.nam, o.ky, Thue.thuTuTu(o.tru || (g[0] || Thue.NHOM[0]).id)) : null, stt = 0;
      Thue.NHOM.forEach(function (n) {
        var x = r.filter(function (a) { return a.nhom === n.id; }); if (!x.length && !(k && (k.nhom[n.id].gtgt || k.nhom[n.id].tncn))) return; stt++;
        than.push(hang([td(''), td(''), td(stt + '. Ngành nghề: ' + n.luat), td('')], 'nganh'));
        (o.gop ? gopNgay(x) : x).forEach(function (a) { than.push(hang([td(a.so, 'g'), td(So.ngayVn(a.ngay), 'g'), td(a.dg || n.luat), td(U.so(a.tien), 'so')])); });
        than.push(hang([td(''), td(''), td('Tổng cộng (' + stt + ')'), td(U.so(So.tong(x)), 'so')], 'cong'), hang([td(''), td(''), td('Thuế GTGT (' + U.pt(n.gtgt) + ')'), td(k ? U.so(k.nhom[n.id].gtgt) : '', 'so')]), hang([td(''), td(''), td('Thuế TNCN (' + U.pt(n.tncn) + ')'), td(k && biet ? U.so(k.nhom[n.id].tncn) : '', 'so')]));
      });
      than.push(hang([td(''), td(''), td('Tổng số thuế GTGT phải nộp'), td(k ? U.so(k.gtgt) : '', 'so')], 'cong'), hang([td(''), td(''), td('Tổng số thuế TNCN phải nộp'), td(k && biet ? U.so(k.tncn) : '', 'so')], 'cong'));
      if (k && k.luyKe > Thue.MIEN) {
        if (o.ky !== 'nam') ghi.push('Thuế kỳ này bằng thuế tính trên doanh thu cộng dồn từ tháng 1 đến hết kỳ (' + U.so(k.luyKe) + ' đồng)' + (k.truoc > Thue.MIEN ? ', trừ phần đã tính ở các quý trước.' : '. Các quý trước chưa vượt 1 tỷ nên phần đó tính luôn vào kỳ này.'));
        if (!biet) ghi.push('Dòng thuế TNCN để trống vì hộ có nhiều nhóm ngành và chưa chọn nhóm được trừ 1 tỷ trước. Thuế GTGT chưa trừ các khoản giảm (nếu có).');
        else ghi.push('Thuế TNCN tính trên phần vượt 1 tỷ' + (g.length > 1 && o.tru ? ', trừ trước ở nhóm: ' + Thue.nhom(o.tru).luat.toLowerCase() : '') + '. Số trên chưa trừ các khoản giảm thuế (nếu có).');
      }
    }
    var cot = s2 ? [['Số hiệu', 'A'], ['Ngày, tháng', 'B'], ['Diễn giải', 'C'], ['Số tiền', '1']] : [['Ngày, tháng', 'A'], ['Diễn giải', 'B'], ['Số tiền', '1']];
    var dauB = s2 ? [el('tr', {}, el('th', { colspan: 2 }, 'Chứng từ'), el('th', { rowspan: 2 }, 'Diễn giải'), el('th', { rowspan: 2 }, 'Số tiền')), el('tr', {}, el('th', {}, 'Số hiệu'), el('th', {}, 'Ngày, tháng'))] : [el('tr', {}, cot.map(function (x) { return el('th', {}, x[0]); }))];
    dauB.push(el('tr', { class: 'kh' }, cot.map(function (x) { return el('th', {}, x[1]); })));
    return [el('div', { class: 'i-dau' }, el('div', {}, el('p', {}, el('b', {}, 'Hộ, cá nhân kinh doanh: '), c(h.ten)), el('p', {}, el('b', {}, 'Địa chỉ: '), c(h.diaChi)), el('p', {}, el('b', {}, 'Mã số thuế: '), c(h.mst))), el('div', { class: 'i-mau' }, el('b', {}, 'Mẫu số ' + o.mau + '-HKD'), el('p', {}, '(Kèm theo Thông tư số 152/2025/TT-BTC)'))),
      el('h1', {}, 'Sổ doanh thu bán hàng hoá, dịch vụ'), el('div', { class: 'i-giua' }, el('p', {}, 'Địa điểm kinh doanh: ' + c(h.diaDiem || h.diaChi)), el('p', {}, 'Kỳ kê khai: ' + kyIn(o.ky))), el('p', { class: 'i-dvt' }, 'Đơn vị tính: đồng'),
      el('table', { class: s2 ? 's2' : 's1' }, el('colgroup', {}, cot.map(function () { return el('col'); })), el('thead', {}, dauB), el('tbody', {}, than)), ghi.map(function (x) { return el('p', { class: 'i-ghi' }, x); }),
      el('div', { class: 'i-ky' }, el('p', {}, 'Ngày ..... tháng ..... năm ........'), el('b', {}, 'Người đại diện hộ kinh doanh, cá nhân kinh doanh'), el('p', {}, '(Ký, ghi rõ họ tên, đóng dấu nếu có)'))];
  }
  $('#i-in').onclick = function () {
    var o = chonIn(); Kho.ho(o.ho); $('#d-in').close(); U.dat($('#to-in'), toIn(o)); var td = document.title; document.title = 'so-' + o.mau + '-' + o.ky + '-' + S.nam;
    document.body.classList.add('dang-in'); function xong() { document.body.classList.remove('dang-in'); document.title = td; U.dat($('#to-in')); g.removeEventListener('afterprint', xong); } var g = window; g.addEventListener('afterprint', xong); setTimeout(function () { g.print(); }, 50);
  };

  /* ---------- cài lên máy ---------- */
  var cai = null; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); cai = e; $('#b-cai').hidden = false; }); $('#b-cai').onclick = function () { if (cai) { cai.prompt(); cai = null; this.hidden = true; } };

  macDinh();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && U.homNay() !== hn) { var cu = hn; hn = U.homNay(); if (ngay.value === cu && !suaId) ngay.value = hn; veNgay(); ve(); } });
  Kho.mo(function () { tai(); }).then(tai).then(function () { $('#so-app').dataset.san = '1'; }).catch(function () { U.bao('Không mở được sổ trên máy này. Thử tải lại trang.', 'Tải lại', function () { location.reload(); }, 0); });
})();
