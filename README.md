# Sổ Hộ Kinh Doanh

https://sohokinhdoanh.pages.dev/ : trang độc lập giúp hộ kinh doanh biết phải làm gì về thuế và ghi sổ doanh thu trên điện thoại. Không thuộc cơ quan thuế.

## Đưa lên Cloudflare Pages
Nối repo này, **không** đặt lệnh build, thư mục xuất bản là `public`. File trong `public/` đã dựng sẵn và được commit.
Sửa nội dung thì sửa trong `src/`, chạy `python3 build.py` rồi commit cả `public/`. Đừng sửa tay `public/` (trừ ảnh, font, file xác minh Google).
`public/_headers` đặt CSP chỉ cho script cùng trang. Sau này gắn công cụ đếm hay quảng cáo thì phải nới CSP, và sửa đoạn “Dữ liệu của bạn” trong `src/trang/gioi-thieu.html`.

## Cấu trúc
- `build.py`: khung trang, nguồn, sitemap, robots, manifest, `sw.js`. Đổi ngày cập nhật ở `NGAY`, `ISO`.
- `src/trang/`: nội dung từng trang. `src/trang.css`.
- `src/js/thue.js`: quy tắc thuế và hạn. `so.js`: logic sổ, CSV, sao lưu. `xlsx.js`: ghi .xlsx. `kho.js`: IndexedDB và dự phòng.
- `src/js/sw.js`: bản offline. Bản mới chờ người dùng bấm Cập nhật.
- `src/anh.py`: vẽ lại icon, ảnh og (cần Playwright).

## Kiểm thử
```
node --test tests/*.test.js            # cần python3 + openpyxl cho bài xlsx
python3 tests/e2e.py [thư mục ảnh]     # cần playwright, google-chrome, poppler-utils, openpyxl
```

## Chưa xác minh được (29/12/2026)
Danh sách đầy đủ ở trang Giới thiệu. Quan trọng nhất: hộ nhiều ngành có được chọn ngành trừ 1 tỷ không; văn bản gốc của mức 10 tỷ từ 2027; ký hiệu tờ khai khi trên 1 tỷ; danh mục ngành nghề hiện hành.

## Giấy phép
Mã nguồn MIT. Font Phudu, Asap: SIL OFL 1.1, xem `public/a/LICENSE-*.txt`.
