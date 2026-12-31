#!/usr/bin/env python3
"""Dựng trang tĩnh: src/ -> public/. Chạy: python3 build.py . Không cần cài gì thêm."""
import hashlib, html, json, re, pathlib
G = pathlib.Path(__file__).resolve().parent; S = G / 'src'; P = G / 'public'; A = P / 'a'
WEB = 'https://sohokinhdoanh.pages.dev'; NGAY = '29/12/2026'; ISO = '2026-12-29'

# (đường dẫn, file, tên trên menu, title, description, js riêng)
TRANG = [
 ('/', 'trang-chu', 'Tôi phải làm gì?', 'Hộ kinh doanh phải nộp thuế gì, nộp khi nào? Xem ngay', 'Nhập doanh thu và ngành nghề để biết hộ kinh doanh của bạn có phải nộp thuế không, nộp mẫu nào, ghi sổ nào và hạn gần nhất còn bao nhiêu ngày.', ['trang-chu']),
 ('/so-sanh-thue/', 'so-sanh-thue', 'So sánh cách tính', 'So sánh 2 cách tính thuế hộ kinh doanh 2026, 2027', 'Tính thuế thu nhập cá nhân hộ kinh doanh theo doanh thu và theo tiền lãi, có từng bước, mức giảm 30% và mức lãi mà hai cách ra bằng nhau.', ['so-sanh']),
 ('/so-doanh-thu/', 'so-doanh-thu', 'Sổ doanh thu', 'Sổ doanh thu hộ kinh doanh S1a, S2a: ghi, in, xuất Excel', 'Ghi doanh thu hằng ngày trên điện thoại, tự cộng tháng, quý, năm, báo khi gần 1 tỷ, in theo mẫu S1a-HKD, S2a-HKD, xuất Excel. Dùng được khi mất mạng.', ['xlsx', 'kho', 'so-trang']),
 ('/thong-bao-doanh-thu/', 'thong-bao-doanh-thu', 'Thông báo doanh thu', 'Thông báo doanh thu hộ kinh doanh năm 2026: hạn, cách làm', 'Ai phải thông báo doanh thu mẫu 01/TKN-CNKD, hạn cho từng trường hợp, các bước trên eTax Mobile, lỗi hay gặp và số liệu theo ngành nghề để chép.', ['kho', 'thong-bao']),
 ('/muc-thue-suat/', 'muc-thue-suat', 'Mức thuế suất', 'Thuế suất hộ kinh doanh 2026 theo ngành nghề, có ví dụ', 'Bảng tỷ lệ thuế GTGT và thuế TNCN của hộ kinh doanh theo từng nhóm ngành: bán hàng, ăn uống, sản xuất, dịch vụ, kèm ví dụ tính từng bước dễ hiểu.', []),
 ('/gioi-thieu/', 'gioi-thieu', 'Giới thiệu', 'Giới thiệu Sổ Hộ Kinh Doanh, cách kiểm tra số liệu', 'Ai làm trang Sổ Hộ Kinh Doanh, số liệu thuế được đối chiếu ra sao, những điểm chưa xác minh được, dữ liệu của bạn nằm ở đâu và cách liên hệ.', []),
 ('/404.html', '404', None, 'Không tìm thấy trang này', 'Địa chỉ bạn mở không có trên Sổ Hộ Kinh Doanh. Từ đây bạn có thể về trang xem việc cần làm, mở sổ doanh thu hoặc tra mức thuế suất theo ngành.', []),
]
NGUON = {
 'nd68': ('Nghị định 68/2026/NĐ-CP', 'https://thuvienphapluat.vn/documents/law.aspx?id=Q%3DpnMU16VTTm', 'thuế hộ kinh doanh, hạn khai, hoá đơn, cách chọn phương pháp', 1),
 'nd141': ('Nghị định 141/2026/NĐ-CP', 'https://thuvienphapluat.vn/documents/law.aspx?id=k%3DpBek9EZ3Tn', 'nâng mức 500 triệu lên 1 tỷ', 1),
 'nd398': ('Nghị định 398/2026/NĐ-CP', 'https://cafebiz.vn/toan-van-nghi-dinh-398-2026-nd-cp-ve-giam-thue-thu-nhap-ca-nhan-thue-thu-nhap-doanh-nghiep-176261107170625178.chn', 'hướng dẫn giảm 30% thuế TNCN theo Nghị quyết 43/2026/QH16; bản đăng lại trên CafeBiz', 1),
 'tt152': ('Thông tư 152/2025/TT-BTC', 'https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/28/final-152signed-17695739990221209521402.pdf', 'mẫu sổ S1a, S2a; bản trên Công báo', 1),
 'gtgt': ('Thời hạn giảm thuế GTGT theo Nghị quyết 204/2025/QH15 và Nghị định 174/2025/NĐ-CP', 'https://thuvienphapluat.vn/phap-luat/nam-2027-co-giam-thue-gtgt-khong-nam-2027-con-uu-dai-thue-nao-co-giam-thue-gtgt-2-nam-2027-khong-307505.html', 'bài của Thư Viện Pháp Luật', 1),
 'l33': ('Luật Thuế TNCN 109/2025/QH15, Điều 7, và Luật 33/2026/QH16', None, 'thuế suất và mức được chọn từ năm 2027; chúng tôi mới đọc qua báo và bài phân tích, chưa đối chiếu văn bản gốc', 0),
 'tt50': ('Thông tư 18/2026/TT-BTC và Thông tư 50/2026/TT-BTC', None, 'mẫu 01/TKN-CNKD, 01/BK-STK; mới đọc qua nguồn thứ cấp', 0),
 'bht': ('Báo Hà Tĩnh, infographic ngày 23/12/2026', 'https://baohatinh.vn/infographic-huong-dan-ho-kinh-doanh-thong-bao-doanh-thu-nam-2026-online-post323206.html', 'các bước thông báo doanh thu trên eTax Mobile', 0),
}
def doc(p): return (S / p).read_text(encoding='utf-8')
def bam(b): return hashlib.sha256(b).hexdigest()[:10]

# --- file tĩnh vào public/a, địa chỉ có ?v= theo nội dung ---
(A / 'trang.css').write_text(re.sub(r'url\(([\w-]+\.woff2)\)', lambda m: f'url({m[1]}?v={bam((A / m[1]).read_bytes())})', doc('trang.css')), encoding='utf-8')
for f in (S / 'js').glob('*.js'):
    if f.name != 'sw.js': (A / f.name).write_bytes(f.read_bytes())
def v(ten): return f'/a/{ten}?v={bam((A / ten).read_bytes())}'

ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%2317483d' d='M3 1h26v30H3z'/%3E%3Cpath fill='%230e322a' d='M3 1h5v30H3z'/%3E%3Cpath fill='%23fff' d='M11 6h15v11H11z'/%3E%3Cpath stroke='%23472a7d' stroke-width='2' d='M13 10h11M13 14h7'/%3E%3C/svg%3E"
def ld(duong, ten, title, mo, than):
    g = []
    if duong in ('/', '/so-sanh-thue/', '/so-doanh-thu/'):
        g.append({'@type': 'WebApplication', 'name': title, 'url': WEB + duong, 'inLanguage': 'vi', 'applicationCategory': 'BusinessApplication', 'operatingSystem': 'Trình duyệt web', 'browserRequirements': 'Cần JavaScript', 'description': mo, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'VND'}, 'author': {'@type': 'Person', 'name': 'Nguyễn Văn Hiền'}})
    elif duong != '/404.html':
        g.append({'@type': 'WebPage', 'name': title, 'url': WEB + duong, 'inLanguage': 'vi', 'description': mo, 'dateModified': ISO, 'author': {'@type': 'Person', 'name': 'Nguyễn Văn Hiền'}})
    hoi = re.findall(r'<h3 class="hoi">(.*?)</h3>\s*<p>(.*?)</p>', than, re.S)
    if hoi: g.append({'@type': 'FAQPage', 'inLanguage': 'vi', 'mainEntity': [{'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub(r'\s+', ' ', re.sub('<.*?>', '', a)))}} for q, a in hoi]})
    return f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False)}</script>' if g else ''
def nguon(ma):
    li = ''.join(f'<li>{f"<a href={chr(34)}{html.escape(u)}{chr(34)} rel={chr(34)}noopener{chr(34)}>{t}</a>" if u else t}: {g}{"" if ok else " <b>(chưa đối chiếu văn bản gốc)</b>"}.</li>' for t, u, g, ok in (NGUON[m] for m in ma))
    return f'<section class="to nguon khong-in"><h2>Nguồn</h2><ul>{li}</ul><p>Cập nhật {NGAY}. Trang tham khảo do cá nhân làm, không phải của cơ quan thuế và không thay cho tư vấn thuế. Quy định có thể thay đổi, khi cần chắc chắn hãy hỏi cơ quan thuế quản lý bạn. <a href="/gioi-thieu/">Cách chúng tôi kiểm tra số liệu</a></p></section>'
def dung(t):
    duong, f, menu, title, mo, js = t; than = doc(f'trang/{f}.html')
    than = re.sub(r'\{\{nguon:([\w,]+)\}\}', lambda m: nguon(m[1].split(',')), than).replace('{{ngay}}', NGAY)
    muc = ''.join(f'<li><a href="{d}"{" aria-current=" + chr(34) + "page" + chr(34) if d == duong else ""}>{m}</a></li>' for d, _, m, *_ in TRANG if m)
    e = html.escape; loi = duong == '/404.html'
    dau = '<meta name="robots" content="noindex">' if loi else f'''<link rel="canonical" href="{WEB}{duong}">
<meta property="og:type" content="website">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="Sổ Hộ Kinh Doanh">
<meta property="og:url" content="{WEB}{duong}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(mo)}">
<meta property="og:image" content="{WEB}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Cuốn sổ bìa xanh, nhãn vở đề Sổ Hộ Kinh Doanh">
<meta name="twitter:card" content="summary_large_image">'''
    return f'''<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(mo)}">
{dau}
<meta name="theme-color" content="#17483d">
<link rel="icon" href="{ICON}">
<link rel="apple-touch-icon" href="{v('icon-192.png')}">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="{v('asap-vietnamese-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{v('trang.css')}">
<script src="{v('co-js.js')}"></script>
{ld(duong, menu, title, mo, than)}
</head>
<body>
<a class="bo-qua" href="#noi-dung">Tới nội dung</a>
<header class="dau"><div class="khung">
<a class="nhan" href="/">Sổ Hộ Kinh Doanh</a>
<button type="button" id="nut-muc" aria-expanded="false" aria-controls="muc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>Mục lục</button>
<nav id="muc" aria-label="Các trang"><ul>{muc}</ul></nav>
</div></header>
<main id="noi-dung"><div class="khung">
{than}
</div></main>
<footer class="chan khong-in"><div class="khung">
<p>Sổ Hộ Kinh Doanh là trang độc lập do Nguyễn Văn Hiền làm, không thuộc cơ quan thuế hay cơ quan nhà nước nào.</p>
<ul>{muc}</ul>
<div class="tien-nho"><p>Trang miễn phí. Nếu bạn định mua sắm trên Shopee, có thể đi qua <a href="https://s.shopee.vn/3BA1q7hrAN" target="_blank" rel="sponsored noopener">link Shopee này</a>. Đây là link tiếp thị liên kết: tác giả có thể được nhận hoa hồng.</p>
<details><summary>Ủng hộ tác giả</summary><div class="qr"><img src="{v('qr.png')}" width="132" height="132" loading="lazy" alt="Mã VietQR chuyển khoản tới NGUYỄN VĂN HIỀN"><p>Quét bằng app ngân hàng.<br>Người nhận: NGUYỄN VĂN HIỀN</p></div></details></div>
</div></footer>
<div id="bao" role="status" hidden></div>
{'<div id="to-in"></div>' if f == 'so-doanh-thu' else ''}
{''.join(f'<script src="{v(x + ".js")}"></script>' + chr(10) for x in ['thue', 'so', 'chung'] + js)}</body>
</html>
'''
def main():
    (A / 'co-js.js').write_text("document.documentElement.classList.add('co-js');\n")
    (P / 'manifest.webmanifest').write_text(json.dumps({'name': 'Sổ Hộ Kinh Doanh', 'short_name': 'Sổ hộ KD', 'description': 'Ghi doanh thu hằng ngày cho hộ kinh doanh, dùng được khi mất mạng.', 'lang': 'vi', 'id': '/so-doanh-thu/', 'start_url': '/so-doanh-thu/', 'scope': '/', 'display': 'standalone', 'background_color': '#e3e9e6', 'theme_color': '#17483d',
        'icons': [{'src': v(f'icon-{n}.png'), 'sizes': f'{n}x{n}', 'type': 'image/png', 'purpose': p} for n in (192, 512) for p in ('any', 'maskable')]}, ensure_ascii=False, indent=1), encoding='utf-8')
    for t in TRANG:
        o = P / (t[0].strip('/') if t[0].endswith('.html') else t[0].strip('/') + '/index.html').lstrip('/'); o.parent.mkdir(exist_ok=True); o.write_text(re.sub(r'\n{2,}', '\n', dung(t)), encoding='utf-8')
    (P / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{WEB}{t[0]}</loc><lastmod>{ISO}</lastmod></url>\n' for t in TRANG if t[2]) + '</urlset>\n')
    (P / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {WEB}/sitemap.xml\n')
    (P / '_headers').write_text('''/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
/a/*
  Cache-Control: public, max-age=31536000, immutable
/sw.js
  Cache-Control: no-cache
''')
    ds = [t[0] for t in TRANG if t[2]] + ['/manifest.webmanifest'] + [v(f.name) for f in sorted(A.iterdir()) if f.suffix in ('.js', '.css', '.woff2') or f.name == 'icon-192.png']
    # font trong CSS cũng mang ?v= nên trùng địa chỉ ở đây
    m = hashlib.sha256(); [m.update((P / (u.split('?')[0].lstrip('/') + ('index.html' if u.endswith('/') else ''))).read_bytes()) for u in ds]
    (P / 'sw.js').write_text(doc('js/sw.js').replace("__BAN__'", m.hexdigest()[:12] + "'").replace('= __DS__;', '= ' + json.dumps(ds) + ';'), encoding='utf-8')
    print('Xong:', len(TRANG), 'trang,', sum(1 for x in P.rglob('*') if x.is_file()), 'file')
main()
