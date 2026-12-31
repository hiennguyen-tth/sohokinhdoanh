(function () {
  'use strict';
  var $ = U.$, el = U.el, f = $('#ss'), dt = $('#s-dt'), cp = $('#s-cp'), q = new URLSearchParams(location.search);
  if (/^\d{1,13}$/.test(q.get('dt') || '')) dt.value = U.so(Number(q.get('dt')));
  if (/^(hang|sx|dv|khac)$/.test(q.get('nhom') || '')) f.nhom.value = q.get('nhom');
  if (/^202[67]$/.test(q.get('nam') || '')) f.nam.value = q.get('nam');
  function d(a, b, cl) { return el('tr', { class: cl }, el('th', { scope: 'row' }, a), el('td', {}, b)); }
  function bang(tieu, ds, ghi) { return el('div', { class: 'tinh' }, el('table', {}, el('caption', {}, tieu), el('tbody', {}, ds)), ghi ? el('p', { class: 'goi' }, ghi) : null); }
  function ve() {
    var r = U.tien(dt), c = U.tien(cp), nam = +f.nam.value, id = f.nhom.value, n = Thue.nhom(id), g20 = f.giam20.checked && nam === 2026, kq = $('#s-kq');
    f.giam20.disabled = nam !== 2026; $('#s-g20ghi').hidden = nam === 2026;
    $('#s-dtdoc').textContent = r ? So.docGon(r) : ''; $('#s-cpdoc').textContent = c ? So.docGon(c) : '';
    if (!r) { U.dat(kq, el('p', { class: 'cho' }, 'Nhập doanh thu để xem phép tính.')); return; }
    if (r <= Thue.MIEN) { U.dat(kq, el('h2', {}, 'Không cần so sánh'), el('p', {}, 'Doanh thu từ 1 tỷ trở xuống thì không phải nộp thuế GTGT và TNCN. Việc cần làm là ', el('a', { href: '/thong-bao-doanh-thu/' }, 'thông báo doanh thu'), '.')); return; }
    var v = Thue.gtgt(r, id, nam, g20), vt = Thue.tyLeGtgt(id, nam, g20), A = Thue.theoDoanhThu(r, id, nam), B = c == null ? null : Thue.theoThuNhap(r, c, nam), hv = Thue.hoaVon(r, id), duoc = A.duoc, D = U.dong, ra = [];
    var g30 = Thue.duocGiam30(r, nam);
    ra.push(bang('Thuế GTGT, giống nhau ở cả hai cách', [d('Doanh thu cả năm', D(r)), d('Nhân tỷ lệ', U.pt(vt)), d('Thuế GTGT', D(v), 'tong')], g20 ? 'Đang giả định toàn bộ hàng thuộc diện giảm và có xuất hoá đơn: ' + U.pt(n.gtgt) + ' bớt 20% còn ' + U.pt(vt) + '.' : null));
    ra.push(el('h2', {}, 'Thuế TNCN tính theo hai cách'));
    var a = duoc ? bang('Cách 1: theo doanh thu', [d('Doanh thu', D(r)), d('Trừ mức không chịu thuế', '\u2212' + D(Thue.MIEN)), d('Còn lại', D(A.nen)), d('Nhân thuế suất', U.pt(A.suat)), d('Thuế trước giảm', D(A.truoc)), g30 ? d('Giảm 30%', '\u2212' + D(A.giam)) : null, d('Thuế TNCN', D(A.nop), 'tong')].filter(Boolean), 'Lãi hay lỗ vẫn nộp số này.')
      : el('div', { class: 'tinh' }, el('h3', {}, 'Cách 1: theo doanh thu'), el('p', {}, 'Không được chọn. Năm ' + nam + ', cách này chỉ dành cho hộ có doanh thu trên 1 tỷ đến ' + (nam === 2026 ? '3' : '10') + ' tỷ.'));
    var b = B ? bang('Cách 2: theo tiền lãi', [d('Doanh thu', D(r)), d('Trừ chi phí có chứng từ', '\u2212' + D(c)), d(B.lai < 0 ? 'Lỗ' : 'Tiền lãi', D(Math.abs(B.lai))), d('Nhân thuế suất', U.pt(B.suat)), d('Thuế trước giảm', D(B.truoc)), g30 ? d('Giảm 30%', '\u2212' + D(B.giam)) : null, d('Thuế TNCN', D(B.nop), 'tong')].filter(Boolean), 'Không được trừ thêm 1 tỷ. Chi phí không có hoá đơn, chứng từ thì không trừ được.')
      : el('div', { class: 'tinh' }, el('h3', {}, 'Cách 2: theo tiền lãi'), el('p', {}, 'Điền chi phí có chứng từ ở trên để tính. Thuế suất với doanh thu này là ' + U.pt(Thue.suatThuNhap(r)) + ' trên tiền lãi.'));
    ra.push(el('div', { class: 'haicach' }, a, b));
    if (duoc) {
      var ph = (hv / r * 100).toFixed(1).replace('.', ',');
      ra.push(el('div', { class: 'moc' }, el('h2', {}, 'Điểm hai cách bằng nhau'), el('p', { class: 'lon' }, 'Lãi khoảng ' + D(hv)), el('p', {}, 'Tức ' + ph + '% doanh thu. Tính ra từ ' + D(A.truoc) + ' chia ' + U.pt(Thue.suatThuNhap(r)) + '. Lãi có chứng từ thấp hơn mức này thì cách 2 ra ít thuế hơn; lãi cao hơn thì cách 1 ra ít thuế hơn.')));
      if (B) {
        var k = A.nop - B.nop;
        ra.push(el('p', { class: 'ket' }, k === 0 ? 'Với số bạn nhập, hai cách ra bằng nhau. Cách 1 đỡ phải giữ chứng từ chi phí.' :
          k > 0 ? 'Với số bạn nhập, cách 2 ra ít hơn ' + D(k) + ' một năm, với điều kiện chi phí ' + D(c) + ' đều có chứng từ hợp lệ. Chỉ cần ' + D(Math.max(1, c - (r - hv))) + ' chi phí bị loại là lợi thế này hết. Còn phải tính công ghi sổ chi phí, quyết toán hằng năm và việc giữ cách này đủ 2 năm.' :
            'Với số bạn nhập, cách 1 ra ít hơn ' + D(-k) + ' một năm và không cần chứng minh chi phí. Nếu năm tới bạn lãi mỏng đi hoặc lỗ thì kết quả có thể đảo lại, vì cách 1 vẫn tính trên doanh thu.'));
      }
    }
    function hang(y) { var ok = r <= Thue.tranChon(y), a = Thue.theoDoanhThu(r, id, y), b = c == null ? null : Thue.theoThuNhap(r, c, y); return el('tr', {}, el('th', { scope: 'row' }, 'Năm ' + y), el('td', {}, D(Thue.gtgt(r, id, y, f.giam20.checked))), el('td', {}, ok ? D(a.nop) : 'Không được chọn'), el('td', {}, b ? D(b.nop) : 'Cần chi phí')); }
    ra.push(el('h2', {}, 'Cùng số này, hai năm khác nhau ở đâu?'), el('div', { class: 'cuon', tabindex: '0', role: 'region', 'aria-label': 'Bảng so sánh năm 2026 và 2027' }, el('table', { class: 'bang' }, el('thead', {}, el('tr', {}, ['Năm', 'Thuế GTGT', 'TNCN cách 1', 'TNCN cách 2'].map(function (x) { return el('th', { scope: 'col' }, x); }))), el('tbody', {}, hang(2026), hang(2027)))),
      el('p', {}, g30 ? 'Số TNCN trong bảng đã giảm 30%. Nếu cuối năm doanh thu vượt 10 tỷ thì phải nộp lại phần đã giảm.' : 'Doanh thu trên 10 tỷ nên không được giảm 30% thuế TNCN.'));
    U.dat(kq, ra);
  }
  U.oTien(dt, ve); U.oTien(cp, ve); f.addEventListener('change', ve); f.addEventListener('submit', function (e) { e.preventDefault(); ve(); }); ve();
})();
