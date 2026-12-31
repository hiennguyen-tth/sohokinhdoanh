/* Nơi cất sổ: IndexedDB; không được thì localStorage; vẫn không được thì chỉ giữ trong lúc mở trang.
   Mọi hàm ghi chỉ xong khi dữ liệu đã nằm trong máy, lỗi thì ném ra để giao diện báo. */
(function (g) {
  'use strict';
  var KHOA = 'soho-dong', KHOA_HO = 'soho-ho', db = null, kieu = '', nho = [], kenh = null;
  function mo() {
    return new Promise(function (xong, hong) {
      if (!g.indexedDB) return hong(); var q, t = setTimeout(hong, 4000);
      try { q = indexedDB.open('soho', 1); } catch (e) { return hong(e); }
      q.onupgradeneeded = function () { q.result.createObjectStore('dong', { keyPath: 'id' }); };
      q.onsuccess = function () { clearTimeout(t); db = q.result; db.onversionchange = function () { db.close(); }; xong(); };
      q.onerror = function () { clearTimeout(t); hong(q.error); };
    });
  }
  function giao(cach, lam) { return new Promise(function (xong, hong) { var t = db.transaction('dong', cach), r = lam(t.objectStore('dong')); t.oncomplete = function () { xong(r && r.result); }; t.onabort = t.onerror = function () { hong(t.error || new Error('Không ghi được')); }; }); }
  function bao() { if (kenh) kenh.postMessage(1); }
  function docLs() { var s = localStorage.getItem(KHOA); return s ? JSON.parse(s) : []; }
  var Kho = {
    kieu: function () { return kieu; },
    mo: function (khiDoi) {
      if (g.BroadcastChannel) { kenh = new BroadcastChannel('soho'); if (khiDoi) kenh.onmessage = khiDoi; }
      else if (khiDoi) g.addEventListener('storage', function (e) { if (e.key === KHOA) khiDoi(); });
      return mo().then(function () { kieu = 'idb'; }, function () {
        try { localStorage.setItem('soho-thu', '1'); localStorage.removeItem('soho-thu'); docLs(); kieu = 'ls'; } catch (e) { kieu = 'nho'; }
      });
    },
    tatCa: function () { if (kieu === 'idb') return giao('readonly', function (s) { return s.getAll(); }); return Promise.resolve().then(function () { return kieu === 'ls' ? docLs() : nho.slice(); }); },
    /* them: các dòng thêm hoặc ghi đè; xoa: các id bỏ; thay: true thì xoá sạch trước. Cùng một giao dịch. */
    ghi: function (them, xoa, thay) {
      if (kieu === 'idb') return giao('readwrite', function (s) { if (thay) s.clear(); (xoa || []).forEach(function (i) { s.delete(i); }); (them || []).forEach(function (r) { s.put(r); }); }).then(bao);
      return Kho.tatCa().then(function (ds) {
        var m = new Map(); if (!thay) ds.forEach(function (r) { m.set(r.id, r); }); (xoa || []).forEach(function (i) { m.delete(i); }); (them || []).forEach(function (r) { m.set(r.id, r); });
        ds = Array.from(m.values()); if (kieu === 'ls') localStorage.setItem(KHOA, JSON.stringify(ds)); else nho = ds; bao();
      });
    },
    ho: function (moi) { try { if (moi) localStorage.setItem(KHOA_HO, JSON.stringify(moi)); return JSON.parse(localStorage.getItem(KHOA_HO)) || {}; } catch (e) { return moi || {}; } },
    nhoLai: function (k, v) { try { if (v !== undefined) localStorage.setItem('soho-' + k, JSON.stringify(v)); return JSON.parse(localStorage.getItem('soho-' + k)); } catch (e) { return null; } }
  };
  g.Kho = Kho;
})(window);
