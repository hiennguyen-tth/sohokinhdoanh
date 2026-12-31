(function () {
  'use strict';
  var $ = U.$, f = $('#hoi'), dt = $('#h-dt'), el = U.el, TY = Thue.TY;
  var hn = U.homNay(), cu = null; $('#h-nam').value = hn < '2027-04-01' ? '2026' : '2027';
  function dong(id, chinh, phu) { U.dat($('#' + id), el('p', { class: 'chinh' }, chinh), [].concat(phu || []).map(function (x) { return el('p', {}, x); })); }
  function ve() {
    var r = U.tien(dt), nam = +$('#h-nam').value, id = f.nhom.value, n = Thue.nhom(id), moi = $('#h-moi').value;
    /* change bắn ra lúc rời ô nhập; vẽ lại khi số không đổi sẽ nuốt mất cú bấm vào nút bên dưới */
    var nay = [r, nam, id, moi].join(); if (nay === cu) return; cu = nay;
    $('#h-doc').textContent = r == null ? '' : r === 0 ? '0 đồng' : So.docGon(r) + ' một năm';
    $('#o-moi').hidden = nam !== 2026; if (nam !== 2026) moi = '';
    $('#kq').classList.toggle('trong', r == null); if (r == null) { ['k-thue', 'k-nop', 'k-so', 'k-hd'].forEach(function (i) { dong(i, '\u00a0'); }); dong('k-han', 'Nhập doanh thu ở trên để xem'); U.dat($('#k-di')); return; }
    var mien = r <= Thue.MIEN, chon = Thue.duocChon(r, nam), h = Thue.hanToi({ doanhThu: r, nam: nam, homNay: hn, moi: moi, thuNhap: !mien && !chon });
    if (mien) {
      dong('k-thue', 'Không phải nộp', 'Doanh thu năm từ 1 tỷ trở xuống thì không nộp thuế GTGT và thuế TNCN. Nhưng vẫn phải báo doanh thu cho thuế.');
      dong('k-nop', 'Thông báo doanh thu', 'Mẫu 01/TKN-CNKD, làm được trên eTax Mobile.' + (moi ? ' Mới mở thì kèm bảng kê tài khoản ngân hàng, mẫu 01/BK-STK.' : ''));
      dong('k-so', 'Sổ S1a-HKD', 'Mỗi lần bán hoặc mỗi ngày một dòng: ngày, diễn giải, số tiền.');
      dong('k-hd', 'Chưa bắt buộc', 'Doanh thu cộng dồn vượt 1 tỷ thì bắt buộc.');
    } else {
      var v = Thue.gtgt(r, id, nam), p = Thue.theoDoanhThu(r, id, nam);
      dong('k-thue', chon ? 'Khoảng ' + U.dong(v + p.nop) + ' một năm' : 'GTGT ' + U.dong(v) + ', cộng thuế TNCN',
        chon ? ['GTGT ' + U.dong(v) + ' và TNCN ' + U.dong(p.nop) + (p.giam ? ' (đã giảm 30%)' : '') + ', tính theo doanh thu.', 'Bạn cũng có thể chọn tính TNCN theo tiền lãi.']
          : 'Mức doanh thu này chỉ được tính TNCN theo tiền lãi: ' + U.pt(Thue.suatThuNhap(r)) + ' của (doanh thu trừ chi phí có chứng từ).');
      dong('k-nop', 'Tờ khai thuế theo ' + (r > 50 * TY ? 'tháng' : 'quý'), ['Khai GTGT và TNCN trên eTax Mobile.' + (Thue.duocGiam30(r, nam) ? ' Muốn được giảm 30% TNCN thì kèm Mẫu 01 của Nghị định 398/2026.' : '')]);
      dong('k-so', chon ? 'Sổ S2a-HKD' : 'Sổ S2b đến S2e-HKD', chon ? 'Nếu chọn tính TNCN theo tiền lãi thì dùng bộ sổ S2b đến S2e.' : 'Bộ sổ có ghi cả chi phí. Sổ trên trang này chỉ ghi doanh thu.');
      dong('k-hd', 'Bắt buộc', 'Loại có mã của cơ quan thuế hoặc từ máy tính tiền có kết nối. Mới vượt 1 tỷ thì đăng ký trong 30 ngày kể từ ngày cuối của kỳ bị vượt.');
    }
    var cn = h.nghi ? ' Ngày này rơi vào ' + U.THU[h.thu] + ', nên làm xong trước đó.' : '';
    dong('k-han', So.ngayVn(h.ngay) + (h.con > 0 ? ', còn ' + h.con + ' ngày' : h.con === 0 ? ', là hôm nay' : ', đã qua ' + (-h.con) + ' ngày'), [h.viec + '.' + cn, h.con < 0 ? 'Nếu chưa nộp, hãy nộp ngay và hỏi cơ quan thuế quản lý bạn.' : moi === 'h1' && mien && hn > '2026-07-31' ? 'Hạn báo 6 tháng đầu năm là 31/07/2026, đã qua. Nếu chưa báo thì làm ngay.' : !mien && h.con >= 0 ? 'Quý trước còn thiếu tờ khai nào thì bổ sung ngay, đừng đợi hạn này.' : null].filter(Boolean));
    $('#k-han').classList.toggle('gap', h.con <= 45);
    var q = '?dt=' + r + '&nhom=' + id + '&nam=' + nam;
    U.dat($('#k-di'), mien ? [el('a', { class: 'nut chinh', href: '/thong-bao-doanh-thu/' }, 'Xem cách thông báo'), el('a', { class: 'nut', href: '/so-doanh-thu/' }, 'Mở sổ ghi doanh thu')]
      : [chon ? el('a', { class: 'nut chinh', href: '/so-sanh-thue/' + q }, 'So sánh hai cách tính') : null, el('a', { class: 'nut' + (chon ? '' : ' chinh'), href: '/so-doanh-thu/' }, 'Mở sổ ghi doanh thu')]);
  }
  U.oTien(dt, ve); f.addEventListener('change', ve);
  f.addEventListener('submit', function (e) { e.preventDefault(); if (U.tien(dt) == null) return dt.focus(); dt.blur(); $('#kq').scrollIntoView({ block: 'start' }); });
  ve();
})();
