/* Dùng chung mọi trang: định dạng, ô nhập tiền, menu, bản offline. */
(function (g) {
  'use strict';
  var d = document, U = {
    $: function (s, r) { return (r || d).querySelector(s); },
    $$: function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); },
    so: So.dinhDang, dong: function (n) { return So.dinhDang(n) + '\u00a0đ'; },
    pt: function (vp) { return String(vp / 100).replace('.', ',') + '%'; },
    homNay: function () { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); },
    THU: ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'],
    /* tạo phần tử: el('p', {class:'x'}, 'chữ', con...) - luôn là textContent, không chèn HTML */
    el: function (t, a) {
      var e = d.createElement(t), i; for (i in a || {}) { if (a[i] === true) e.setAttribute(i, ''); else if (a[i] != null && a[i] !== false) e.setAttribute(i, a[i]); }
      for (i = 2; i < arguments.length; i++) { var c = arguments[i]; [c].flat(Infinity).forEach(function (x) { if (x != null) e.append(x); }); } return e;
    },
    dat: function (e) { e.replaceChildren.apply(e, Array.prototype.slice.call(arguments, 1).flat(Infinity).filter(function (x) { return x != null; })); },
    /* ô tiền: tự thêm dấu chấm, giữ con trỏ */
    oTien: function (o, khiDoi) {
      o.addEventListener('input', function () {
        var sau = o.value.slice(o.selectionStart).replace(/\D/g, '').length, s = o.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13);
        o.value = s ? So.dinhDang(s) : ''; var p = o.value.length; while (sau > 0 && p > 0) { p--; if (/\d/.test(o.value[p])) sau--; }
        if (d.activeElement === o) o.setSelectionRange(p, p); if (khiDoi) khiDoi();
      });
    },
    tien: function (o) { var s = o.value.replace(/\D/g, ''); return s ? Number(s) : null; },
    chep: function (s) {
      function cu() { var t = U.el('textarea', { readonly: true, class: 'an' }); t.value = s; d.body.append(t); t.select(); var k = d.execCommand('copy'); t.remove(); return k; }
      return navigator.clipboard ? navigator.clipboard.writeText(s).then(function () { return true; }, cu) : Promise.resolve(cu());
    },
    bao: function (chu, nut, lam, ms) {
      var b = U.$('#bao'); clearTimeout(b._t);
      U.dat(b, U.el('span', {}, chu), nut ? U.el('button', { type: 'button' }, nut) : null); b.hidden = false;
      if (nut) U.$('button', b).onclick = function () { b.hidden = true; lam(); };
      if (ms !== 0) b._t = setTimeout(function () { b.hidden = true; }, ms || 3500);
    }
  };
  g.U = U;
  var m = U.$('#nut-muc'), n = U.$('#muc');
  if (m) m.addEventListener('click', function () { var mo = m.getAttribute('aria-expanded') !== 'true'; m.setAttribute('aria-expanded', mo); n.classList.toggle('mo', mo); });
  /* Bản mới chỉ thay khi người dùng bấm, hoặc khi mọi tab đã đóng: không tải lại giữa lúc đang nhập. */
  if ('serviceWorker' in navigator && g.isSecureContext) g.addEventListener('load', function () {
    var bam = false;
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(function (r) {
      function moi(w) { if (w && navigator.serviceWorker.controller) U.bao('Trang có bản mới.', 'Cập nhật', function () { bam = true; w.postMessage('cap-nhat'); }, 0); }
      if (r.waiting) moi(r.waiting);
      r.addEventListener('updatefound', function () { var w = r.installing; w.addEventListener('statechange', function () { if (w.state === 'installed') moi(w); }); });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (bam) location.reload(); });
  });
})(window);
