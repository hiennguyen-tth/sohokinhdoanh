"""Vẽ lại icon và og.png (chỉ chạy khi đổi nhận diện). Cần playwright + google-chrome."""
import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(__file__).resolve().parent.parent / 'public'
F = ''.join(f"@font-face{{font-family:{n};font-weight:100 900;src:url(file://{P}/a/{n.lower()}-{s}-wght-normal.woff2);{u}}}" for n in ('Phudu', 'Asap') for s, u in (('latin', ''), ('vietnamese', 'unicode-range:U+102-103,U+110-111,U+128-129,U+168-169,U+1A0-1A1,U+1AF-1B0,U+300-301,U+303-304,U+308-309,U+323,U+1EA0-1EF9')))
ICON = '<body style="margin:0;background:#17483d"><svg viewBox="0 0 64 64" style="display:block;width:100vw;height:100vh"><path fill="#17483d" d="M0 0h64v64H0z"/><path fill="#0e322a" d="M0 0h13v64H0z"/><path fill="#fff" d="M20 17h31v26H20z"/><path fill="none" stroke="#472a7d" stroke-width="1.4" d="M22 19h27v22H22z"/><path stroke="#472a7d" stroke-width="3" d="M26 26h19M26 33h12"/></svg>'
OG = f'''<style>{F}*{{box-sizing:border-box}}body{{margin:0;width:1200px;height:630px;background:#17483d;border-left:86px solid #0e322a;position:relative;font-family:Asap;overflow:hidden}}
.n{{position:absolute;left:70px;top:70px;width:560px;background:#fff;padding:12px}}.n>div{{border:4px solid #472a7d;padding:34px 34px 30px;color:#472a7d}}.n b{{display:block;font:650 78px/1.12 Phudu}}.n p{{font-size:31px;line-height:1.4;margin:22px 0 0;color:#201c2b}}
.t{{position:absolute;right:-20px;top:120px;width:440px;height:560px;background:#fff;transform:rotate(3deg)}}.t i{{display:flex;justify-content:space-between;height:62px;border-bottom:2px solid #b5cfe2;padding:14px 50px 0 86px;font-style:normal;font-size:27px;color:#472a7d;font-weight:600}}.t::before{{content:"";position:absolute;left:62px;top:0;bottom:0;width:6px;border:solid #c4343f;border-width:0 2px}}</style>
<div class="t"><i></i><i>Ngày<span>Số tiền</span></i><i>Diễn giải</i><i>Tháng</i><i>Quý</i><i>Cả năm</i><i></i><i></i></div><div class="n"><div><b>Sổ Hộ Kinh Doanh</b><p>Phải làm gì về thuế, hạn nào,<br>ghi sổ nào. Ghi doanh thu ngay<br>trên điện thoại.</p></div></div>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    tam = P.parent / 'src' / '_tam.html'
    for h, w, ht, f in ((ICON, 192, 192, 'a/icon-192.png'), (ICON, 512, 512, 'a/icon-512.png'), (OG, 1200, 630, 'og.png')):
        tam.write_text('<!doctype html><meta charset=utf-8>' + h, encoding='utf-8'); g = b.new_page(viewport={'width': w, 'height': ht}); g.goto(f'file://{tam}'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(200); g.screenshot(path=P / f)
    tam.unlink(); b.close()
