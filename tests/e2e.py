"""Kiểm thử trên Chrome thật, phục vụ public/ kèm CSP trong _headers. Chạy: python3 tests/e2e.py [thư mục ảnh]"""
import datetime, functools, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time
import openpyxl
from playwright.sync_api import sync_playwright
GOC = pathlib.Path(__file__).resolve().parent.parent; TAM = pathlib.Path(tempfile.mkdtemp()); PUB = TAM / 'public'; shutil.copytree(GOC / 'public', PUB)
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else TAM / 'anh'); OUT.mkdir(parents=True, exist_ok=True)
CSP = re.search(r'Content-Security-Policy: (.*)', (PUB / '_headers').read_text())[1]
class Im(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Content-Security-Policy', CSP); super().end_headers()
    def send_error(self, ma, *a, **k):
        if ma != 404: return super().send_error(ma, *a, **k)
        d = (PUB / '404.html').read_bytes(); self.send_response(404); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(d))); self.end_headers(); self.wfile.write(d)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Im, directory=str(PUB))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}'; CAC = ['/', '/so-sanh-thue/', '/so-doanh-thu/', '/thong-bao-doanh-thu/', '/muc-thue-suat/', '/gioi-thieu/']
qua = hong = 0
def ok(dk, ten, them=''):
    global qua, hong
    if dk: qua += 1
    else: hong += 1; print('HỎNG:', ten, them)
def ngu_canh(b, w, h=844, **k):
    c = b.new_context(viewport={'width': w, 'height': h}, locale='vi-VN', timezone_id='Asia/Ho_Chi_Minh', accept_downloads=True, is_mobile=w < 700, has_touch=w < 700, **k)
    c.loi = []; c.ngoai = []
    c.on('request', lambda r: c.ngoai.append(r.url) if not r.url.startswith((URL, 'data:', 'blob:')) else None)
    c.on('weberror', lambda e: c.loi.append(str(e.error))); c.on('console', lambda m: c.loi.append(m.text) if m.type == 'error' else None)
    return c
def mo(c, d):
    p = c.new_page(); p.clock.set_fixed_time(datetime.datetime(2026, 12, 29, 2, 0, tzinfo=datetime.timezone.utc)); p.goto(URL + d); p.evaluate('document.fonts.ready'); return p
def so_san(p): p.wait_for_selector('#so-app[data-san]')
def cho(p, js):  # wait_for_function cần eval, CSP của trang không cho
    het = time.time() + 15
    while not p.evaluate(js):
        if time.time() > het: raise TimeoutError(js)
        time.sleep(.01)
def tran(p): return p.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
def chu(p, s): return p.locator(s).first.inner_text().replace('\xa0', ' ')
def ghi(p, tien, dg='', ngay=None, kenh='mat', nhom='hang'):
    p.fill('#n-tien', ''); p.type('#n-tien', str(tien)); p.fill('#n-dg', dg)
    if ngay: p.fill('#n-ngay', ngay)
    p.check(f'#nhap [name=kenh][value={kenh}]', force=True); p.check(f'#nhap [name=nhom][value={nhom}]', force=True); p.click('#n-luu')
    cho(p, "document.querySelector('#n-tien').value===''")
def tai(p, nut):
    with p.expect_download() as d: p.click(nut)
    f = TAM / d.value.suggested_filename; d.value.save_as(f); return f

def luong(b, w):
    T = f'{w}: '; c = ngu_canh(b, w, 800 if w > 700 else 844)
    for d in CAC + ['/khong-co/']:
        p = mo(c, d); p.wait_for_timeout(150); ten = d.strip('/') or 'trang-chu'
        ok(tran(p) <= 0, T + d + ' tràn ngang', tran(p)); ok(p.locator('h1:visible').count() == 1, T + d + ' một h1')
        nho = p.evaluate("""()=>[...document.querySelectorAll('button,select,input,summary,.nut,nav a,.chan li a')].filter(e=>e.offsetParent&&!e.closest('.an')).map(e=>{const r=(e.closest('label.tich')||e).getBoundingClientRect();return [e.id||e.textContent.slice(0,20),Math.round(r.width),Math.round(r.height)]}).filter(x=>x[1]<44||x[2]<44)""")
        ok(not nho, T + d + ' nút nhỏ hơn 44', nho); p.screenshot(path=OUT / f'{w}-{ten}.png', full_page=True); p.close()
    c.loi = [x for x in c.loi if '404' not in x]
    # trang chủ
    p = mo(c, '/')
    if w < 700:
        ok(not p.locator('#muc').is_visible(), T + 'mục lục đóng'); p.click('#nut-muc'); ok(p.locator('#muc a').first.is_visible(), T + 'mục lục mở'); p.click('#nut-muc')
    p.type('#h-dt', '600000000'); ok(p.input_value('#h-dt') == '600.000.000', T + 'chấm phần nghìn')
    ok('Không phải nộp' in chu(p, '#k-thue') and '01/TKN-CNKD' in chu(p, '#k-nop') and 'S1a' in chu(p, '#k-so') and '31/01/2027, còn 33 ngày' in chu(p, '#k-han') and 'Chủ nhật' in chu(p, '#k-han'), T + 'dưới 1 tỷ', chu(p, '#kq'))
    p.select_option('#h-moi', 'h1'); ok('31/07/2026' in chu(p, '#k-han') and 'BK-STK' in chu(p, '#k-nop'), T + 'mới mở'); p.select_option('#h-moi', '')
    p.screenshot(path=OUT / f'{w}-chu-600tr.png')
    p.fill('#h-dt', '1000000000'); ok('Không phải nộp' in chu(p, '#k-thue'), T + 'đúng 1 tỷ')
    p.fill('#h-dt', '1500000000'); t = chu(p, '#k-thue'); ok('16.750.000' in t and '15.000.000' in t and '1.750.000' in t, T + '1,5 tỷ', t); ok('quý 4/2026' in chu(p, '#k-han') and 'S2a' in chu(p, '#k-so') and 'Bắt buộc' in chu(p, '#k-hd'), T + 'việc trên 1 tỷ')
    p.screenshot(path=OUT / f'{w}-chu-1ty5.png')
    p.fill('#h-dt', '4000000000'); ok('17%' in chu(p, '#k-thue') and 'S2b' in chu(p, '#k-so') and p.locator('#k-di a').count() == 1, T + '4 tỷ 2026'); p.select_option('#h-nam', '2027'); ok('S2a' in chu(p, '#k-so') and 'quý 1/2027' in chu(p, '#k-han'), T + '4 tỷ 2027')
    p.fill('#h-dt', '60000000000'); ok('20%' in chu(p, '#k-thue') and 'tháng 1/2027' in chu(p, '#k-han') and 'Mẫu 01' not in chu(p, '#k-nop'), T + '60 tỷ')
    p.fill('#h-dt', '2000000000'); p.click('#k-di a:has-text("So sánh")'); p.wait_for_selector('.moc')
    # so sánh
    ok(p.input_value('#s-dt') == '2.000.000.000' and p.locator('[name=nam]:checked').input_value() == '2027', T + 'mang số sang'); ok('33.333.333' in chu(p, '.moc') and '1,7%' in chu(p, '.moc'), T + 'điểm bằng nhau', chu(p, '.moc'))
    p.check('[name=nam][value="2026"]', force=True); p.fill('#s-cp', '1980000000'); k = chu(p, '.ket'); ok('cách 2 ra ít hơn 1.400.000' in k and '13.333.333' in k and '2 năm' in k and 'chứng từ' in k, T + 'kết luận có điều kiện', k)
    p.screenshot(path=OUT / f'{w}-ss-day.png', full_page=True)
    p.fill('#s-cp', '1900000000'); k = chu(p, '.ket'); ok('cách 1 ra ít hơn 7.000.000' in k, T + 'cách 1 ít hơn', k)
    p.check('[name=giam20]'); ok('16.000.000' in chu(p, '.tinh .tong'), T + 'giảm 20%'); p.check('[name=nam][value="2027"]', force=True); ok('20.000.000' in chu(p, '.tinh .tong') and p.locator('[name=giam20]').is_disabled(), T + '2027 không giảm')
    p.fill('#s-dt', '3000000001'); p.check('[name=nam][value="2026"]', force=True); ok('Không được chọn' in chu(p, '.haicach') and p.locator('.moc').count() == 0, T + 'trên 3 tỷ 2026'); p.fill('#s-dt', '1000000000'); ok('Không cần so sánh' in chu(p, '#s-kq'), T + '1 tỷ không cần so'); ok(tran(p) <= 0, T + 'so sánh tràn'); p.close()
    # sổ
    p = mo(c, '/so-doanh-thu/'); so_san(p)
    p.click('#n-luu'); ok(p.locator('#n-tien-loi').is_visible(), T + 'báo thiếu tiền')
    p.type('#n-tien', '350'); p.click('#n-000'); ok(p.input_value('#n-tien') == '350.000' and chu(p, '#n-doc') == '350 nghìn', T + 'nút 000'); p.fill('#n-dg', 'Bán <b>gạo</b>'); p.press('#n-dg', 'Enter'); p.wait_for_selector('#ds .dong')
    ok('Bán <b>gạo</b>' in chu(p, '#ds .dong') and p.locator('#ds b').count() == 0, T + 'không chèn HTML'); ok(chu(p, '#m-tong') == '350.000 đ', T + 'tổng năm')
    p.click('[data-ngay="1"]'); ghi(p, 1200000, 'Đơn Shopee', kenh='san'); ok('28/12/2026' in chu(p, '#ds'), T + 'hôm qua'); ok(p.locator('#nhap [name=kenh]:checked').input_value() == 'san', T + 'nhớ kênh')
    p.screenshot(path=OUT / f'{w}-so-dau.png')
    p.click('#ds .dong >> nth=0'); ok(p.locator('#n-ngay').bounding_box()['width'] >= 150, T + 'ô ngày đủ rộng'); ok('Sửa dòng' in chu(p, '#n-td'), T + 'mở sửa'); p.fill('#n-tien', '400000'); p.click('#n-luu'); p.wait_for_selector('#ds .t:text-is("400.000")'); ok(chu(p, '#m-tong') == '1.600.000 đ' and p.locator('#ds .dong').count() == 2, T + 'sửa xong')
    p.click('#ds .xoa >> nth=0'); p.wait_for_selector('#bao:has-text("Đã xoá")'); ok(p.locator('#ds .dong').count() == 1, T + 'xoá'); p.click('#bao button'); cho(p, "document.querySelectorAll('#ds .dong').length===2"); ok(chu(p, '#m-tong') == '1.600.000 đ', T + 'hoàn tác xoá')
    p.fill('#s-q', 'gao'); cho(p, "document.querySelectorAll('#ds .dong').length===1"); ok(True, T + 'tìm'); p.fill('#s-q', 'zzz'); p.wait_for_selector('#ds .cho'); p.fill('#s-q', ''); p.wait_for_selector('#ds .dong')
    ghi(p, 798400000, 'Doanh số lớn', '2026-02-10'); ok(p.locator('#moc').get_attribute('data-muc') == 'gan' and 'Sắp tới' in chu(p, '#m-canh'), T + 'gần 1 tỷ'); ok(p.input_value('#s-ky') == 't2', T + 'chuyển sang kỳ vừa ghi')
    ghi(p, 200000000, 'Sửa máy', '2026-08-05', nhom='dv', kenh='ck'); ok(p.locator('#moc').get_attribute('data-muc') == 'sat' and 'chưa vượt' in chu(p, '#m-pt'), T + 'đúng 1 tỷ chưa vượt', chu(p, '#m-pt'))
    ghi(p, 300000000, 'Mùa Tết', '2026-11-20'); m = chu(p, '#m-canh'); ok('quý 4' in m and '31/01/2027' in m, T + 'vượt quý 4', m)
    p.click('#tong [data-ky=q3]'); ok('200.000.000' in chu(p, '#ds-tong') and p.input_value('#s-ky') == 'q3', T + 'bấm quý'); p.click('#tong [data-ky=nam]'); ok('1.300.000.000' in chu(p, '#ds-tong'), T + 'cả năm')
    p.reload(); so_san(p); ok(chu(p, '#m-tong') == '1.300.000.000 đ', T + 'còn sau khi tải lại'); p.select_option('#s-ky', 'nam'); p.screenshot(path=OUT / f'{w}-so-day.png', full_page=True)
    # xuất
    f = tai(p, '#x-xlsx'); wb = openpyxl.load_workbook(f); s = wb.worksheets[0]; ok(s.max_row == 7 and s['D7'].value == 1300000000 and s['A2'].value == datetime.datetime(2026, 2, 10) and wb.worksheets[1]['B18'].value == 1300000000, T + 'xlsx đúng số', [s.max_row, s['D7'].value, wb.worksheets[1]['B18'].value])
    csv = tai(p, '#x-csv'); ok(csv.read_text('utf-8-sig').count('\n') == 6, T + 'csv 5 dòng'); js = tai(p, '#x-luu'); ok(len(json.loads(js.read_text())['dong']) == 5 and '29/12/2026' in chu(p, '#luu-luc'), T + 'sao lưu')
    # nhập: trùng hết
    p.set_input_files('#f-csv', csv); p.wait_for_selector('#d-csv[open]'); ok('5 dòng đã có' in chu(p, '#c-trungso') and p.locator('#c-ghi').is_disabled(), T + 'nhận ra trùng', chu(p, '#c-trungso')); p.click('#d-csv [data-dong]')
    m2 = TAM / 'm.csv'; m2.write_text('Ngày;Nội dung;Số tiền\n01/03/2025;Hàng A;1.500.000\nsai;Hàng B;20\n02/03/2025;Hàng C;2.000.000\n', encoding='utf-8'); p.set_input_files('#f-csv', m2); p.wait_for_selector('#d-csv[open]'); x = chu(p, '#c-xem'); ok('2 dòng sẽ được ghi' in x and '3.500.000' in x and '1 dòng bị bỏ' in x and tran(p) <= 0, T + 'xem trước', x)
    p.screenshot(path=OUT / f'{w}-csv.png'); p.click('#c-ghi'); p.wait_for_selector('#bao:has-text("Đã ghi 2")'); ok(chu(p, '#m-tong') == '3.500.000 đ' and p.input_value('#s-nam') == '2025', T + 'nhập csv sang 2025'); p.click('#bao button'); cho(p, "document.querySelector('#m-tong').textContent.startsWith('0')"); ok(True, T + 'hoàn tác nhập')
    # khôi phục
    p.select_option('#s-nam', '2026'); p.set_input_files('#f-json', m2); p.wait_for_selector('#bao:has-text("không phải bản sao lưu")'); ok(chu(p, '#m-tong') == '1.300.000.000 đ', T + 'file lạ không phá sổ')
    p.click('#tong [data-ky=nam]'); p.click('#ds .xoa >> nth=0'); cho(p, "document.querySelectorAll('#ds .dong').length===4"); p.set_input_files('#f-json', js); p.wait_for_selector('#d-json[open]'); ok('5 dòng' in chu(p, '#k-noi'), T + 'đọc sao lưu'); p.click('#k-gop'); p.wait_for_selector('#bao:has-text("Đã khôi phục")'); ok(chu(p, '#m-tong') == '1.300.000.000 đ', T + 'gộp khôi phục')
    # ghi gộp
    p.click('#x-gop'); p.select_option('#g-nam', '2027'); ok(p.locator('#g-1').is_disabled(), T + 'tháng tương lai bị khoá'); p.select_option('#g-nam', '2025'); p.fill('#g-1', '10000000'); p.fill('#g-2', '20000000'); ok('30.000.000' in chu(p, '#g-cong'), T + 'cộng gộp'); p.screenshot(path=OUT / f'{w}-gop.png'); p.click('#g-ghi'); p.wait_for_selector('#bao:has-text("2 dòng gộp")'); ok('28/02/2025' in chu(p, '#ds'), T + 'ngày cuối tháng'); p.click('#bao button'); p.wait_for_timeout(200); p.select_option('#s-nam', '2026')
    # in
    p.click('#x-in'); p.wait_for_selector('#d-in[open]'); ok(p.locator('[name=mau]:checked').input_value() == 'S2a' and p.locator('#o-tru').is_visible() and 'chưa xác minh' in chu(p, '#i-khoang'), T + 'S2a mặc định, hỏi nhóm'); p.fill('#i-ten', 'Tạp hoá Thử Nghiệm'); p.fill('#i-mst', '0123456789'); p.fill('#i-diaChi', '12 Lê Lợi, Hà Tĩnh'); p.screenshot(path=OUT / f'{w}-in.png')
    p.evaluate("window.print=()=>{}"); p.select_option('#i-ky', 'nam'); p.click('#i-in'); p.wait_for_selector('.dang-in', state='attached'); t = p.locator('#to-in').text_content(); ok('Mẫu số S2a-HKD' in t and '21.000.000' in t and 'Tổng số thuế TNCN phải nộp' in t, T + 'nội dung S2a', t[-500:]); ok('để trống vì hộ có nhiều nhóm' in t, T + 'nói rõ vì sao trống')
    if w == 390: p.pdf(path=OUT / 's2a-trong.pdf', prefer_css_page_size=True)
    p.evaluate("dispatchEvent(new Event('afterprint'))"); ok(p.locator('#to-in').text_content() == '' and p.locator('#nhap').is_visible(), T + 'trở lại sau in')
    p.click('#x-in'); p.select_option('#i-tru', 'dv'); p.select_option('#i-ky', 'q4'); p.click('#i-in'); p.wait_for_selector('.dang-in', state='attached'); t = p.locator('#to-in').text_content(); ok('cộng dồn từ tháng 1' in t and 'trừ trước ở nhóm: dịch vụ' in t and '1.500.000' in t, T + 'S2a quý 4', t[-600:])
    if w == 390: p.pdf(path=OUT / 's2a-q4.pdf', prefer_css_page_size=True)
    p.evaluate("dispatchEvent(new Event('afterprint'))"); ok(tran(p) <= 0, T + 'sổ tràn'); p.close()
    # thông báo
    p = mo(c, '/thong-bao-doanh-thu/'); p.wait_for_selector('.chep'); t = chu(p, '#t-bang'); ok('1.100.000.000' in t and '200.000.000' in t and '1.300.000.000' in t and 'đã vượt 1 tỷ' in t, T + 'số từ sổ', t); p.select_option('#t-ky', 'h1'); ok('798.400.000' in chu(p, '#t-bang'), T + '6 tháng đầu')
    p.evaluate("navigator.clipboard.writeText=t=>{window._c=t;return Promise.resolve()}"); p.click('.chep button >> nth=0'); ok(p.evaluate('_c') == '798400000', T + 'chép số'); p.locator('#td-so').scroll_into_view_if_needed(); p.screenshot(path=OUT / f'{w}-tb-so.png'); p.close()
    ok(not c.loi, T + 'lỗi console', c.loi); ok(not c.ngoai, T + 'gọi ra ngoài', c.ngoai); c.close()

def nhieu(b):
    c = ngu_canh(b, 390); p = mo(c, '/so-doanh-thu/'); so_san(p)
    p.evaluate("""async()=>{const r=[];for(let i=0;i<5000;i++){const y=2025+i%2,m=1+i%12,d=1+i%28;r.push(So.lamSach({ngay:y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'),tien:100000+i,nhom:['hang','sx','dv','khac'][i%4],kenh:['mat','ck','san'][i%3],dg:'Bán hàng số '+i,so:'HD'+i}))}await Kho.ghi(r)}""")
    t = time.time(); p.reload(); so_san(p); mo_ = time.time() - t
    do = lambda js: p.evaluate("async()=>{const t=performance.now();" + js + ";await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));return performance.now()-t}")
    loc = do("const s=document.querySelector('#s-ky');s.value='nam';s.dispatchEvent(new Event('change'))"); ok(p.locator('#ds .dong').count() == 100, 'vẽ từng 100 dòng'); them = do("document.querySelector('#them-nua').click()")
    tim = do("const s=document.querySelector('#s-q');s.value='so 4999';s.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,121))") - 121; ok('1 dòng' in chu(p, '#ds-tong'), 'tìm trong 5.000', chu(p, '#ds-tong')); p.fill('#s-q', ''); p.wait_for_timeout(200)
    t = time.time(); ghi(p, 123456, 'thêm'); them1 = time.time() - t
    x = do("document.querySelector('#x-xlsx').click()"); print(f'5.000 dòng: mở {mo_:.2f}s, lọc cả năm {loc:.0f}ms, xem thêm {them:.0f}ms, tìm {tim:.0f}ms, ghi 1 dòng (kể cả gõ) {them1:.2f}s, xuất xlsx {x:.0f}ms')
    ok(mo_ < 2 and max(loc, them, tim) < 250 and them1 < 1.5 and x < 1500, 'tốc độ 5.000 dòng')
    # in S1a nhiều trang (năm 2025 có 2.500 dòng, dưới 1 tỷ)
    p.select_option('#s-nam', '2025'); p.evaluate('window.print=()=>{}'); p.click('#x-in'); ok(p.locator('[name=mau]:checked').input_value() == 'S1a', 'S1a khi dưới 1 tỷ'); p.fill('#i-ten', 'Tạp hoá Thử Nghiệm'); p.select_option('#i-ky', 'q1'); p.uncheck('#i-gop'); p.click('#i-in'); p.wait_for_selector('.dang-in', state='attached'); p.pdf(path=OUT / 's1a-q1.pdf', prefer_css_page_size=True)
    txt = subprocess.run(['pdftotext', '-layout', str(OUT / 's1a-q1.pdf'), '-'], capture_output=True, text=True).stdout; n = txt.count('\f'); ok(n > 5 and txt.count('Diễn giải') == n and 'Shopee' not in txt and 'S1a-HKD' in txt, 'S1a lặp tiêu đề, không lẫn link', [n, txt.count('Diễn giải')])
    p.evaluate("dispatchEvent(new Event('afterprint'))"); ok(not c.loi, 'lỗi console khi nhiều dòng', c.loi); c.close()

def ngoai_tuyen(b):
    c = ngu_canh(b, 390); p = mo(c, '/so-doanh-thu/'); so_san(p); ghi(p, 50000, 'có mạng'); p.evaluate('navigator.serviceWorker.ready'); cho(p, 'navigator.serviceWorker.controller!==null')
    c.set_offline(True);
    p.reload(); so_san(p); ok('50.000' in chu(p, '#m-tong'), 'mở lại khi mất mạng'); ghi(p, 70000, 'mất mạng'); p.reload(); so_san(p); ok('120.000' in chu(p, '#m-tong'), 'ghi khi mất mạng'); ok(p.evaluate("document.fonts.check('16px Asap')&&getComputedStyle(document.querySelector('.dau')).backgroundColor") == 'rgb(23, 72, 61)', 'css, font khi mất mạng')
    f = tai(p, '#x-xlsx'); ok(openpyxl.load_workbook(f).worksheets[0].max_row == 4, 'xlsx khi mất mạng')
    for d in CAC: p.goto(URL + d); ok(p.locator('h1:visible').count() == 1, 'mất mạng ' + d)
    c.set_offline(False); p.goto(URL + '/so-doanh-thu/'); so_san(p)
    # bản mới: chờ người dùng bấm, sổ còn nguyên
    s = PUB / 'sw.js'; cu = s.read_text(); s.write_text(re.sub(r"'soho-\w+'", "'soho-banmoi'", cu)); p.type('#n-tien', '999'); p.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())'); p.wait_for_selector('#bao:has-text("bản mới")')
    ok(p.input_value('#n-tien') == '999', 'không tự tải lại khi đang gõ'); p.fill('#n-tien', '')
    with p.expect_navigation(): p.click('#bao button')
    so_san(p); ok(p.evaluate('caches.keys()') == ['soho-banmoi'] and '120.000' in chu(p, '#m-tong'), 'cập nhật xong, sổ còn', p.evaluate('caches.keys()')); s.write_text(cu)
    # hai tab
    q = mo(c, '/so-doanh-thu/'); so_san(q); ghi(q, 30000, 'tab hai'); cho(p, "document.querySelector('#m-tong').textContent.startsWith('150.000')"); ok(True, 'hai tab cùng số')
    loi = [x for x in c.loi if 'ERR_INTERNET' not in x and 'Failed to load' not in x]; ok(not loi, 'lỗi console ngoại tuyến', loi); c.close()
    # không có IndexedDB -> localStorage; không có cả hai -> báo
    c = ngu_canh(b, 390); c.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})"); p = mo(c, '/so-doanh-thu/'); so_san(p); ghi(p, 50000); p.reload(); so_san(p); ok(p.evaluate('Kho.kieu()') == 'ls' and '50.000' in chu(p, '#m-tong'), 'dự phòng localStorage'); c.close()
    c = ngu_canh(b, 390); c.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined});Object.defineProperty(window,'localStorage',{get(){throw new Error('x')}})"); p = mo(c, '/so-doanh-thu/'); so_san(p); ghi(p, 50000); ok('không cho lưu' in chu(p, '#nhac') and '50.000' in chu(p, '#m-tong'), 'báo khi không lưu được'); c.close()

def tinh():
    for d in CAC:
        h = (PUB / d.strip('/') / 'index.html').read_text(); t = re.search('<title>(.*?)</title>', h)[1]; m = re.search('name="description" content="(.*?)"', h)[1]
        ok(len(t) <= 60, d + ' title', len(t)); ok(120 <= len(m) <= 160, d + ' description', len(m)); ok(f'rel="canonical" href="https://sohokinhdoanh.pages.dev{d}"' in h and 'og:image' in h, d + ' canonical, og')
        [json.loads(x) for x in re.findall(r'ld\+json">(.*?)</script>', h)]
        for x in re.findall(r'(?:href|src)="(/[^"#]*)', h): f = PUB / x.split('?')[0].lstrip('/'); ok((f / 'index.html' if x.split('?')[0].endswith('/') else f).is_file(), d + ' link hỏng', x)
        ok('29/12/2026' in h and 'aggregateRating' not in h and h.count('sponsored') == 1, d + ' ngày cập nhật, link Shopee')
    ok(sum((PUB / d.strip('/') / 'index.html').read_text().count('taobaogia.pages.dev') for d in CAC) == 1, 'một link báo giá')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome'); tinh()
    viec = [lambda: luong(b, 360), lambda: luong(b, 390), lambda: luong(b, 1280), lambda: nhieu(b), lambda: ngoai_tuyen(b)]
    for v in viec:
        try: v()
        except Exception as e: hong += 1; import traceback; print('DỪNG GIỮA CHỪNG:', [x for x in traceback.format_exc().split(chr(10)) if 'e2e.py' in x][-1], str(e)[:300])
    b.close()
print(f'{qua} đạt, {hong} hỏng'); sys.exit(1 if hong else 0)
