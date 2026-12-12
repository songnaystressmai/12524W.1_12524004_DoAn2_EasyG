/* ==========================================================
 * DEVELOPERS.JS – TRANG NHÀ PHÁT TRIỂN (developers.html)
 *
 * Hiện lưới tất cả hãng. Bấm 'Xem hãng' (địa chỉ có dạng developers.html#NPT01) → bên dưới hiện thông tin hãng
 * và danh sách game của hãng đó. Hãng được chọn đọc từ phần #mã trên địa chỉ trang.
 ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var E = window.EasyG, UI = E.UI, DB = E.DB;
  var grid = document.getElementById('devGrid');
  var detail = document.getElementById('devDetail');

  /* Vẽ lưới thẻ hãng (không giới hạn số lượng – hãng nào có trong dữ liệu cũng hiện). */
  var devs = DB.nhaPhatTrien.all();
  grid.innerHTML = devs.length
    ? devs.map(UI.devCard).join('')
    : UI.emptyState('Chưa có nhà phát triển nào', 'Dữ liệu sẽ xuất hiện khi quản trị viên thêm hãng mới.');
  UI.refresh(grid);

  /**
   * show: đọc #mã hãng trên địa chỉ → tô viền thẻ hãng đó, dựng khối chi tiết (logo, mô tả, số game, điểm TB, các game) rồi cuộn tới.
   * Không có # hoặc mã sai → ẩn khối chi tiết.
   */
  function show(scroll) {
    var id = decodeURIComponent(location.hash.replace('#', ''));
    var d = id ? DB.nhaPhatTrien.get(id) : null;
    grid.querySelectorAll('.dev-card').forEach(function (c, i) { c.classList.toggle('is-selected', !!d && devs[i].MaNPT === id); });
    if (!d) { detail.innerHTML = ''; return; }

    var games = DB.gamesOf(d.MaNPT).sort(function (a, b) { return (b.DiemDanhGia || 0) - (a.DiemDanhGia || 0); });
    document.title = d.TenNPT + ' – Nhà phát triển | EasyG';
    detail.innerHTML =
      '<div class="dev-detail__box">' +
        '<div class="dev-detail__head">' + UI.phBox(d.Logo, d.TenNPT, 'dev-detail__logo') +
          '<div><span class="eyebrow">Thông tin hãng</span><h2 style="margin-top:.5rem">' + UI.esc(d.TenNPT) + '</h2>' +
          '<p>' + UI.esc(d.MoTa) + '</p>' +
          '<div class="dev-detail__stats"><span class="pill">' + games.length + ' game</span>' +
          '<span class="pill pill--yellow">Điểm TB ' + UI.fmtScore(DB.devScore(d.MaNPT)) + '</span></div></div></div>' +
        '<div class="dev-detail__games"><h3>Games của ' + UI.esc(d.TenNPT) + '</h3>' +
          (games.length ? '<div class="grid-games">' + games.map(UI.gameCard).join('') + '</div>'
            : UI.emptyState('Hãng chưa có game nào', 'Games sẽ hiển thị tại đây khi được thêm vào hệ thống.')) +
          '<div style="margin-top:1.6rem;text-align:center"><a class="btn btn-primary" href="games.html?hang=' + encodeURIComponent(d.MaNPT) + '">Xem trong thư viện games</a></div>' +
        '</div></div>';
    UI.refresh(detail);
    if (scroll) setTimeout(function () { detail.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }

  /* Mỗi khi phần # trên địa chỉ đổi (bấm 'Xem hãng') thì hiện lại chi tiết hãng tương ứng. */
  window.addEventListener('hashchange', function () { show(true); });
  show(!!location.hash);
});
