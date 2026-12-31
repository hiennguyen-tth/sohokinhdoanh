(function () {
  'use strict';
  var $ = U.$, el = U.el, ds = [], nam = $('#t-nam'), ky = $('#t-ky');
  function ve() {
    var k = ky.value, y = +nam.value, r = So.locKy(ds, y, k), o = So.tongHop(r, y), hop = $('#t-bang');
    if (!o.soDong) { U.dat(hop, el('p', { class: 'cho' }, ds.length ? 'Sổ chưa có dòng nào trong kỳ này.' : 'Sổ trên máy này chưa có dòng nào. ', ds.length ? null : el('a', { href: '/so-doanh-thu/' }, 'Mở sổ và ghi doanh thu'), ds.length ? null : ', hoặc ghi nhanh 12 con số theo tháng.')); return; }
    var hang = Thue.NHOM.filter(function (n) { return o.nhom[n.id]; }).map(function (n) { return [n.luat, o.nhom[n.id]]; }).concat([['Tổng doanh thu', o.nam]]);
    var kyTen = ky.options[ky.selectedIndex].text + ' ' + y;
    U.dat(hop, el('ul', { class: 'chep' }, hang.map(function (h, i) {
      var b = el('button', { type: 'button', class: 'nut', 'aria-label': 'Chép số ' + U.so(h[1]) + ', ' + h[0] }, 'Chép'); b.onclick = function () { U.chep(String(h[1])).then(function (k) { U.bao(k ? 'Đã chép ' + U.so(h[1]) : 'Trình duyệt không cho chép. Bạn gõ tay giúp nhé: ' + U.so(h[1])); }); };
      return el('li', { class: i === hang.length - 1 ? 'tong' : null }, el('span', {}, h[0]), el('strong', {}, U.dong(h[1])), b);
    })), el('p', {}, el('button', { type: 'button', class: 'nut', id: 't-het' }, 'Chép cả bảng')), el('p', { class: 'goi' }, 'Cộng từ ' + U.so(o.soDong) + ' dòng trong sổ, ' + kyTen.toLowerCase() + '.' + (k === 'nam' && o.nam > Thue.MIEN ? '' : ' Kiểm lại xem đã đủ mọi tháng, mọi kênh bán chưa.')),
      o.nam > Thue.MIEN ? el('p', { class: 'canh' }, 'Tổng này đã vượt 1 tỷ. Bạn không thuộc diện thông báo doanh thu nữa mà phải khai thuế.') : null);
    $('#t-het').onclick = function () { U.chep('Doanh thu ' + kyTen + '\n' + hang.map(function (h) { return h[0] + ': ' + U.so(h[1]) + ' đồng'; }).join('\n')).then(function (k) { U.bao(k ? 'Đã chép cả bảng' : 'Trình duyệt không cho chép.'); }); };
  }
  function tai() { return Kho.tatCa().then(function (x) { ds = x; ve(); }); }
  nam.value = U.homNay() < '2027-04-01' ? '2026' : '2027'; nam.onchange = ky.onchange = ve;
  Kho.mo(tai).then(tai).catch(function () { U.dat($('#t-bang'), el('p', { class: 'canh' }, 'Không đọc được sổ trên máy này. Thử tải lại trang.')); });
})();
