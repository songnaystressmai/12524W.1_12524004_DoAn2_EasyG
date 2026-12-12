# EasyG – Website review và giới thiệu games

Đồ án 2 · HTML + CSS + JavaScript thuần (không framework) · Dữ liệu lưu bằng **LocalStorage**.

## Cách chạy
Chỉ cần **mở `index.html`** bằng trình duyệt (Chrome / Edge / Firefox / Safari). Không cần cài đặt hay chạy server.
Nếu dùng VS Code, có thể mở bằng tiện ích *Live Server* cho tiện.
> Lần đầu mở, website tự nạp dữ liệu mẫu từ `assets/js/data.js` vào LocalStorage.
> Font chữ (Baloo 2, Nunito) tải từ Google Fonts nên cần Internet; offline thì dùng font hệ thống thay thế, vẫn hiển thị bình thường.

## Tài khoản dùng thử
| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Admin | `admin` | `admin123` |
| Người dùng | `user` | `user123` |
| Người dùng | `linhpham`, `huynguyen`, `tuanminh` | `123456` |

## Cấu trúc thư mục
```
easyg/
├── index.html            Trang chủ
├── games.html            Thư viện games: tìm kiếm, lọc hãng/thể loại, sắp xếp, phân trang
├── game-detail.html      Chi tiết game: mô tả, cấu hình, hình ảnh, điểm, review (?id=G001)
├── developers.html       Nhà phát triển: danh sách hãng, thông tin hãng, games của hãng (#NPT01)
├── about.html            Giới thiệu
├── contact.html          Liên hệ (kiểm tra dữ liệu, thông báo gửi)
├── login.html            Đăng nhập
├── admin.html            Trang quản trị (chỉ Admin)
└── assets/
    ├── css/
    │   ├── base.css          Biến màu/kích thước, reset, kiểu chữ, hoạt ảnh
    │   ├── layout.css        Header, menu di động, footer, banner trang con
    │   ├── components.css    Nút, form, thẻ game/hãng/review, modal, toast…
    │   ├── pages.css         Giao diện riêng từng trang người dùng
    │   ├── admin.css         Giao diện trang quản trị
    │   └── responsive.css    Responsive (1100 / 900 / 640 / 360 px) – tải cuối cùng
    ├── js/
    │   ├── data.js           Dữ liệu mẫu (seed)
    │   ├── storage.js        Lớp lưu trữ LocalStorage + truy vấn nghiệp vụ (EasyG.DB)
    │   ├── auth.js           Đăng nhập, phân quyền (EasyG.Auth)
    │   ├── ui.js             Icon, toast, modal, thẻ game/hãng/review, hiệu ứng (EasyG.UI)
    │   ├── components.js     Header, footer, menu di động, menu người dùng
    │   └── home.js · games.js · game-detail.js · developers.js
    │       contact.js · login.js · admin.js        Mỗi trang một file
    ├── images/               Ảnh của bạn (xem images/README.md để biết tên file cần thêm)
    │   ├── logo/  banners/  developers/  games/  users/
    └── fonts/                (để trống – dành cho font tự host nếu cần)
```

## Đối chiếu với báo cáo
| Báo cáo | Trong code |
|---|---|
| Use case Xem website / Xem games / Xem nhà phát triển / Tra cứu games | `index`, `games`, `game-detail`, `developers`, `about`, `contact` |
| Use case Đánh giá và reviews (cần đăng nhập) | Form review ở `game-detail.html`, chỉ tài khoản **Người dùng** gửi được, mỗi người 1 review/game |
| Use case Đăng nhập | `login.html` + `auth.js` |
| Quản lý games / nhà phát triển / đánh giá & reviews / người dùng | `admin.html` + `admin.js` (thêm, sửa, xóa, tìm kiếm; có kiểm tra dữ liệu và xác nhận xóa) |
| Lớp thực thể NguoiDung, NhaPhatTrien, Game, HinhAnhGame, DanhGia | Tên trường trong `data.js` / `storage.js` giữ nguyên theo báo cáo (`MaGame`, `TenGame`, `DiemDanhGia`…) |
| Lớp Frm… / Ctrl… (VOPC) | Frm = các trang HTML; Ctrl = các hàm xử lý trong file JS của từng trang |
| Lưu LocalStorage | Khóa: `easyg_games`, `easyg_nhaPhatTrien`, `easyg_nguoiDung`, `easyg_danhGia`, `easyg_session` |

Quy tắc nghiệp vụ đã cài:
- Điểm game (`DiemDanhGia`) = trung bình điểm các review, tự cập nhật khi thêm/xóa review.
- Không xóa nhà phát triển còn game; xóa game thì xóa luôn review của game đó; xóa người dùng thì xóa review của người đó.
- Không thể xóa chính mình hoặc Admin cuối cùng.
- Tìm kiếm không phân biệt dấu tiếng Việt.

## Tùy chỉnh nhanh
- **Đổi màu thương hiệu:** sửa biến `--red`, `--yellow`, `--blue`… ở đầu `assets/css/base.css`.
- **Thêm / sửa dữ liệu:** dùng trang quản trị, hoặc sửa `data.js` rồi đổi `version` để nạp lại dữ liệu mẫu (hoặc bấm *Khôi phục dữ liệu mẫu* trong trang Tổng quan của Admin).
- **Xóa toàn bộ dữ liệu đã lưu:** mở DevTools → Application → Local Storage → xóa các khóa bắt đầu bằng `easyg_`.

## Lưu ý
- Dữ liệu games, hãng, review trong `data.js` là **dữ liệu mẫu** để thiết kế và kiểm thử; hãy kiểm tra và thay bằng nội dung thật của bạn.
- Mật khẩu lưu dạng văn bản thường trong LocalStorage và mọi xử lý chạy ở trình duyệt – chỉ phù hợp phạm vi đồ án, **không** dùng mật khẩu thật.

---
## Bản đồ chú thích mã nguồn (muốn sửa gì → mở file nào)
Mỗi file CSS/JS/HTML đều có **banner đầu file** nói rõ file làm gì, và **mỗi khối CSS/hàm JS có chú thích ngay phía trên** (làm gì, dùng ở đâu, sửa thế nào).
CSS đã được giãn dòng: mỗi thuộc tính một dòng.

| Muốn… | Mở file | Tìm |
|---|---|---|
| Đổi màu thương hiệu, bo góc, bóng, font | `assets/css/base.css` | khối `:root` (các biến `--red`, `--yellow`…) |
| Sửa header, menu, footer (giao diện) | `assets/css/layout.css` | `.site-header`, `.main-nav`, `.site-footer` |
| Sửa chữ/nội dung header, footer, mục menu | `assets/js/components.js` | `NAV`, `headerHtml`, `footerHtml` |
| Sửa nút, thẻ game, thẻ hãng, thẻ review, form, popup | `assets/css/components.css` | `.btn`, `.game-card`, `.dev-card`, `.review-card`… |
| Sửa giao diện riêng từng trang | `assets/css/pages.css` | tìm dòng `=====` (Trang chủ, Games, Chi tiết game…) |
| Sửa giao diện điện thoại / máy tính bảng | `assets/css/responsive.css` | các `@media (max-width: …)` |
| Sửa giao diện trang quản trị | `assets/css/admin.css` | `.adm-…` |
| Thêm/sửa dữ liệu mẫu (game, hãng, tài khoản, review) | `assets/js/data.js` | **nhớ đổi `version`** sau khi sửa |
| Sửa cách tìm kiếm / lọc / tính điểm | `assets/js/storage.js` | `DB.searchGames`, `DB.recalc` |
| Sửa quy tắc đăng nhập / đăng ký / phân quyền | `assets/js/auth.js` | `login`, `checkRegister`, `register`, `requireAdmin` |
| Sửa chức năng đặt trước (cách đặt/hủy, thông báo) | `assets/js/preorder.js` | bộ lắng nghe click `[data-preorder]` |
| Sửa trang Danh sách đặt trước / Đăng ký | `preorders.js` / `register.js` | `itemHtml`, `render` / phần `submit` |
| Sửa hình dạng thẻ game / hãng / review, thông báo, popup | `assets/js/ui.js` | `gameCard`, `devCard`, `reviewCard`, `toast`, `openModal` |
| Sửa trang chủ / Games / Chi tiết / Nhà phát triển / Liên hệ / Đăng nhập | `home.js` / `games.js` / `game-detail.js` / `developers.js` / `contact.js` / `login.js` | từng hàm có chú thích |
| Sửa trang quản trị (form, bảng, kiểm tra dữ liệu) | `assets/js/admin.js` | `gameForm`, `devForm`, `userForm`, `viewGames`… |

**Lưu ý lưu dữ liệu:** `storage.js` đã được sửa lỗi nạp lại dữ liệu mẫu ở mỗi lần mở trang (xem mục “Dữ liệu không còn bị mất” cuối file này).
Vì vậy từ nay **sau khi sửa `data.js` phải đổi `version`** (hoặc bấm “Khôi phục dữ liệu mẫu” trong trang quản trị) thì thay đổi mới hiện ra.

---
## Tính năng mới: Đăng ký · Đặt trước game · Lưu dữ liệu ổn định

### 1) Đăng ký tài khoản (`register.html`, `assets/js/register.js`, `Auth.register` trong `auth.js`)
- Người dùng tự tạo tài khoản (họ tên, tên đăng nhập, email, mật khẩu + nhập lại). Vai trò luôn là **Người dùng** (Admin chỉ do Admin tạo trong trang quản trị).
- Quy tắc kiểm tra nằm ở `Auth.checkRegister` (tên đăng nhập và email không được trùng, mật khẩu ≥ 4 ký tự…).
- Đăng ký xong tự đăng nhập và quay về trang đang xem. Có link "Đăng ký" ở header, menu di động, footer và trang đăng nhập.

### 2) Đặt trước game (`preorder.js`, `preorders.html`, `preorders.js`, bảng `DB.datTruoc`)
- EasyG **không bán game**: "đặt trước" chỉ là lưu game vào **danh sách riêng của từng người dùng**.
- Nút đặt trước: biểu tượng thẻ đánh dấu trên mỗi thẻ game, và nút "Đặt trước" ở trang chi tiết game (kèm số "N người đặt trước").
  Bấm lần nữa để hủy (có hỏi xác nhận).
- Chưa đăng nhập → báo và chuyển sang đăng nhập (xong quay lại đúng trang). Admin không có danh sách đặt trước.
- Trang **Danh sách đặt trước** (`preorders.html`, mở từ menu người dùng ở header): xem các game đã đặt, ngày đặt, hủy.
- Admin có thêm mục **Đặt trước** trong trang quản trị để xem toàn bộ lượt đặt trước và xóa nếu cần.
- Bản ghi `DatTruoc`: `MaDT`, `MaND` (người đặt), `MaGame`, `NgayDat`. Xóa game hoặc xóa người dùng sẽ xóa luôn các lượt đặt trước liên quan.

### 3) Dữ liệu không còn bị mất
Nguyên nhân cũ: mỗi lần mở trang, `storage.js` so sánh sai số phiên bản nên **nạp lại dữ liệu mẫu**, làm mất review, đặt trước, tài khoản mới và mọi thay đổi trong admin.
Đã sửa trong `storage.js`:
- Chỉ nạp lại dữ liệu mẫu khi **lần đầu**, khi bạn **đổi `version` trong `data.js`**, hoặc khi mở địa chỉ có **`?reset=1`** (ví dụ `index.html?reset=1`).
- Bảng mới (ví dụ đặt trước) được tự tạo nếu thiếu mà không xóa dữ liệu cũ.
- Nếu trình duyệt chặn LocalStorage, web hiện dải cảnh báo thay vì im lặng mất dữ liệu.

> Nếu mở trực tiếp file mà dữ liệu vẫn không giữ giữa các trang (một số trình duyệt, ví dụ Firefox, có thể coi mỗi file `.html` là một nguồn riêng),
> hãy mở web bằng **Live Server** (VS Code) hoặc `python -m http.server` rồi vào `http://localhost:…`.
