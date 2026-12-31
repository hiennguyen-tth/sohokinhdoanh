/* Bản offline. __BAN__ và __DS__ do build.py điền theo nội dung file.
   Trang HTML: mạng trước, mất mạng (hoặc quá 4 giây) thì dùng bản đã cất. File tĩnh có ?v= theo nội dung: bản cất trước.
   Bản mới nằm chờ, không tự thay giữa chừng; người dùng bấm Cập nhật hoặc đóng hết tab thì mới thay. Không đụng tới sổ (IndexedDB). */
var BAN = 'soho-c2ee80934b24', DS = ["/", "/so-sanh-thue/", "/so-doanh-thu/", "/thong-bao-doanh-thu/", "/muc-thue-suat/", "/gioi-thieu/", "/manifest.webmanifest", "/a/asap-latin-wght-normal.woff2?v=c8bb62be04", "/a/asap-vietnamese-wght-normal.woff2?v=e6cd657011", "/a/chung.js?v=5d748c0b95", "/a/co-js.js?v=fd6af2172f", "/a/icon-192.png?v=c32b4a773c", "/a/kho.js?v=ce1a417528", "/a/phudu-latin-wght-normal.woff2?v=cffb010c92", "/a/phudu-vietnamese-wght-normal.woff2?v=2507c6ceda", "/a/so-sanh.js?v=fc9a5a30c8", "/a/so-trang.js?v=135127648d", "/a/so.js?v=e853b18c73", "/a/thong-bao.js?v=c2405f528d", "/a/thue.js?v=a01502c05e", "/a/trang-chu.js?v=32add2cf46", "/a/trang.css?v=c7c13ceba3", "/a/xlsx.js?v=e867222450"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(BAN).then(function (c) { return c.addAll(DS.map(function (u) { return new Request(u, { cache: 'reload' }); })); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('soho-') === 0 && x !== BAN; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('message', function (e) { if (e.data === 'cap-nhat') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(new Promise(function (xong) {
      var het = false, t; function cat() { return caches.open(BAN).then(function (c) { return c.match(u.pathname); }); }
      function dung(x) { if (!het) { het = true; clearTimeout(t); xong(x); } }
      t = setTimeout(function () { cat().then(function (x) { if (x) dung(x); }); }, 4000);
      fetch(r).then(function (x) { if (x.status >= 500) return cat().then(function (y) { dung(y || x); }); dung(x); }, function () { cat().then(function (x) { return x || caches.match('/so-doanh-thu/'); }).then(function (x) { dung(x || Response.error()); }); });
    })); return;
  }
  if (u.pathname.indexOf('/a/') === 0) e.respondWith(caches.open(BAN).then(function (c) { return c.match(r); }).then(function (x) { return x || fetch(r); }));
});
