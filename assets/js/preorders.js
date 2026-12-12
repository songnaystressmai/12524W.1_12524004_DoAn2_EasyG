/* ==========================================================
 * PREORDERS.JS – TRANG "DANH SÁCH ĐẶT TRƯỚC CỦA TÔI" (preorders.html)
 *
 * Hiện các game mà NGƯỜI DÙNG ĐANG ĐĂNG NHẬP đã đặt trước (mỗi người một danh sách riêng, lưu trong
 * LocalStorage – bảng DB.datTruoc). Mỗi dòng có: ảnh bìa, tên, hãng, ngày phát hành, ngày đã đặt, điểm,
 * nút "Xem game" và nút "Hủy" (nút Hủy là data-preorder → preorder.js xử lý, xong tự vẽ lại trang này).
 *
 * Ba trường hợp: chưa đăng nhập → mời đăng nhập/đăng ký | Admin → báo không có danh sách | Người dùng → danh sách.
 * MUỐN SỬA: giao diện từng dòng → hàm itemHtml (+ CSS .pre-item trong pages.css).
 ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var E = window.EasyG, UI = E.UI, DB = E.DB, Auth = E.Auth;
  var root = document.getElementById('preRoot');

  /* today(): ngày hôm nay 'năm-tháng-ngày' để biết game đã phát hành hay còn "sắp ra mắt". */
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* itemHtml(row): HTML một dòng trong danh sách. row = { pre: bản ghi đặt trước, g: game }. */
  function itemHtml(row, idx) {
    var g = row.g, dev = DB.nhaPhatTrien.get(g.MaNPT);
    var url = 'game-detail.html?id=' + encodeURIComponent(g.MaGame);
    var upcoming = String(g.NgayPhatHanh) > today();
    return '<article class="pre-item reveal" style="--d:' + Math.min(idx * 60, 300) + 'ms">' +
      '<a class="pre-item__cover" href="' + url + '" aria-label="Xem ' + UI.esc(g.TenGame) + '">' + UI.phBox(g.AnhBia, g.TenGame, 'pre-item__ph') + '</a>' +
      '<div class="pre-item__info">' +
        '<div class="pre-item__tags">' +
          '<span class="pill ' + (upcoming ? 'pill--yellow' : 'pill--green') + '">' + UI.icon(upcoming ? 'clock' : 'check') + (upcoming ? 'Sắp ra mắt' : 'Đã phát hành') + '</span>' +
          '<span class="pill pill--blue">' + UI.esc(g.TheLoai) + '</span>' +
        '</div>' +
        '<h3><a href="' + url + '">' + UI.esc(g.TenGame) + '</a></h3>' +
        '<p class="pre-item__meta">' + UI.icon('building') + UI.esc(dev ? dev.TenNPT : 'Chưa rõ hãng') + ' · ' + UI.icon('calendar') + 'Phát hành ' + UI.fmtDate(g.NgayPhatHanh) + '</p>' +
        '<p class="pre-item__date">' + UI.icon('bookmarkFill') + 'Bạn đặt trước ngày <b>' + UI.fmtDate(row.pre.NgayDat) + '</b></p>' +
      '</div>' +
      '<div class="pre-item__actions">' + UI.scoreBadge(g.DiemDanhGia, 'score--sm') +
        '<a class="btn btn-ghost btn-sm" href="' + url + '">Xem game</a>' +
        /* data-variant="remove": nút Hủy – preorder.js xử lý hỏi xác nhận rồi hủy */
        '<button type="button" class="btn btn-danger btn-sm" data-preorder="' + UI.esc(g.MaGame) + '" data-variant="remove">' + UI.icon('trash') + 'Hủy</button>' +
      '</div></article>';
  }

  /* render(): vẽ lại cả trang theo trạng thái đăng nhập hiện tại. */
  function render() {
    var user = Auth.current();

    /* 1) Chưa đăng nhập */
    if (!user) {
      root.innerHTML = UI.emptyState('Bạn chưa đăng nhập',
        'Đăng nhập hoặc đăng ký tài khoản để đặt trước game và xem danh sách riêng của bạn tại đây.',
        '<div class="btn-row"><a class="btn btn-primary" href="login.html?next=preorders.html">Đăng nhập</a>' +
        '<a class="btn btn-yellow" href="register.html?next=preorders.html">Đăng ký</a></div>');
      UI.refresh(root);
      return;
    }

    /* 2) Admin không có danh sách đặt trước */
    if (user.VaiTro !== Auth.USER) {
      root.innerHTML = UI.emptyState('Tài khoản Admin không có danh sách đặt trước',
        'Hãy đăng nhập bằng tài khoản người dùng để đặt trước game. Admin xem tất cả lượt đặt trước trong trang quản trị.',
        '<a class="btn btn-dark" href="admin.html">Đến trang quản trị</a>');
      UI.refresh(root);
      return;
    }

    /* 3) Người dùng: danh sách của riêng họ (bỏ qua game đã bị xóa khỏi hệ thống) */
    var rows = DB.preordersOf(user.MaND)
      .map(function (p) { return { pre: p, g: DB.games.get(p.MaGame) }; })
      .filter(function (r) { return r.g; });

    var head = '<div class="pre-head">' +
      '<div><span class="eyebrow">Danh sách của ' + UI.esc(user.HoTen) + '</span>' +
      '<h2>Bạn đã đặt trước <mark>' + rows.length + '</mark> game</h2></div>' +
      '<a class="btn btn-primary" href="games.html">' + UI.icon('plus') + 'Đặt trước thêm game</a></div>' +
      '<p class="pre-note">' + UI.icon('info') + 'EasyG không bán game – “đặt trước” giúp bạn lưu lại những game mình quan tâm vào danh sách riêng để theo dõi ngày phát hành.</p>';

    root.innerHTML = head + (rows.length
      ? '<div class="pre-list">' + rows.map(itemHtml).join('') + '</div>'
      : UI.emptyState('Danh sách đang trống', 'Bấm biểu tượng thẻ đánh dấu trên một game (hoặc nút “Đặt trước” ở trang chi tiết) để thêm vào đây.',
          '<a class="btn btn-primary" href="games.html">Khám phá games</a>'));
    UI.refresh(root);
  }

  /* Khi đặt/hủy ở bất kỳ đâu (preorder.js phát sự kiện này) → vẽ lại danh sách. */
  document.addEventListener('easyg:preorder-changed', render);
  render();
});
