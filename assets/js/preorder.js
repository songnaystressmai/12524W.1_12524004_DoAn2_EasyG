/* ==========================================================
 * PREORDER.JS – XỬ LÝ NÚT "ĐẶT TRƯỚC" GAME
 *
 * Mọi nút có thuộc tính data-preorder="G001" (nút tròn trên thẻ game, nút lớn ở trang chi tiết,
 * nút "Hủy" ở trang Danh sách đặt trước) đều được xử lý tại đây bằng MỘT bộ lắng nghe chung
 * (click trên toàn trang), nên thẻ game vẽ muộn bằng JavaScript vẫn bấm được.
 *
 * QUY TẮC:
 *   - Chưa đăng nhập        → báo và chuyển sang trang đăng nhập (đăng nhập xong quay lại đúng trang).
 *   - Tài khoản Admin       → không có danh sách đặt trước (báo lỗi nhẹ).
 *   - Người dùng chưa đặt   → thêm vào danh sách đặt trước của riêng họ (DB.addPreorder).
 *   - Người dùng đã đặt rồi → hỏi xác nhận rồi hủy đặt trước (DB.removePreorder).
 * EasyG KHÔNG bán game: "đặt trước" chỉ là lưu game vào danh sách riêng của người dùng.
 *
 * Sau mỗi thay đổi: cập nhật mọi nút/số đếm trên trang (UI.syncPreorder), cập nhật số trên menu người dùng,
 * và phát sự kiện 'easyg:preorder-changed' để trang Danh sách đặt trước tự vẽ lại.
 * Phải nạp SAU components.js (xem thứ tự <script> trong các file .html).
 ========================================================== */
(function () {
  'use strict';
  var E = window.EasyG, UI = E.UI, DB = E.DB, Auth = E.Auth;

  /* currentPage(): trang đang xem (kèm ?id=…) để quay lại sau khi đăng nhập. Ví dụ 'game-detail.html?id=G001'. */
  function currentPage() {
    return location.pathname.split('/').pop() + location.search;
  }

  /* changed(): gọi sau khi đặt/hủy thành công để giao diện cập nhật theo. */
  function changed() {
    UI.syncPreorder(document);
    if (E.Components && E.Components.renderAuth) E.Components.renderAuth();
    document.dispatchEvent(new CustomEvent('easyg:preorder-changed'));
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-preorder]');
    if (!btn) return;
    e.preventDefault();

    var maGame = btn.dataset.preorder;
    var game = DB.games.get(maGame);
    if (!game) return;

    var user = Auth.current();

    /* 1) Chưa đăng nhập */
    if (!user) {
      UI.toast('Hãy đăng nhập để đặt trước game nhé!', 'info');
      setTimeout(function () { location.href = 'login.html?next=' + encodeURIComponent(currentPage()); }, 900);
      return;
    }

    /* 2) Admin không dùng chức năng này */
    if (user.VaiTro !== Auth.USER) {
      UI.toast('Tài khoản Admin không có danh sách đặt trước. Hãy đăng nhập bằng tài khoản người dùng.', 'error', 4200);
      return;
    }

    /* 3) Đã đặt trước → hỏi rồi hủy */
    if (DB.hasPreorder(user.MaND, maGame)) {
      UI.confirm('Hủy đặt trước “' + game.TenGame + '”?', { title: 'Hủy đặt trước', okText: 'Hủy đặt trước' }).then(function (ok) {
        if (!ok) return;
        DB.removePreorder(user.MaND, maGame);
        UI.toast('Đã hủy đặt trước “' + game.TenGame + '”.', 'success');
        changed();
      });
      return;
    }

    /* 4) Chưa đặt → đặt trước */
    DB.addPreorder(user.MaND, maGame);
    UI.toast('Đã đặt trước “' + game.TenGame + '”! Xem trong Danh sách đặt trước của bạn.', 'success', 4000);
    changed();
  });
})();
