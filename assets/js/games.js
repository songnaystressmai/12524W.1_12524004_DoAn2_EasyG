/* ==========================================================
 * GAMES.JS – TRANG THƯ VIỆN GAMES (games.html)
 *
 * Tìm kiếm theo tên, lọc theo hãng và thể loại, sắp xếp, phân trang. Bộ lọc được ghi lên địa chỉ trang
 * (ví dụ games.html?q=zelda&hang=NPT01) nên có thể chia sẻ link, và các trang khác (trang chủ,
 * nhà phát triển) có thể mở thẳng trang này với bộ lọc có sẵn.
 *
 * MUỐN SỬA: số game mỗi trang → PER_PAGE; cách tìm/lọc/sắp xếp → DB.searchGames trong storage.js.
 ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var E = window.EasyG, UI = E.UI, DB = E.DB;
  var $ = function (id) { return document.getElementById(id); };
  /* Số game hiển thị mỗi trang. Đổi số này để tăng/giảm. */
  var PER_PAGE = 12;

  /**
   * TRẠNG THÁI bộ lọc hiện tại, lấy từ địa chỉ trang khi mở: q (từ khóa), hang (mã hãng), theLoai, sort, page.
   */
  var state = {
    q: UI.param('q') || '',
    hang: UI.param('hang') || '',
    theLoai: UI.param('theLoai') || '',
    sort: UI.param('sort') || 'diem',
    page: parseInt(UI.param('page'), 10) || 1
  };

  var devs = DB.nhaPhatTrien.all();
  if (state.hang && !DB.nhaPhatTrien.get(state.hang)) state.hang = '';

  /* Đổ dữ liệu cho bộ lọc */
  var genreSel = $('fGenre');
  DB.genres().forEach(function (t) {
    var o = document.createElement('option'); o.value = t; o.textContent = t; genreSel.appendChild(o);
  });
  $('fQ').value = state.q; genreSel.value = state.theLoai; $('fSort').value = state.sort;
  if (genreSel.value !== state.theLoai) { state.theLoai = ''; genreSel.value = ''; }

  /**
   * renderChips: vẽ hàng chip lọc theo hãng ('Tất cả' + từng hãng kèm số game); chip đang chọn được tô đỏ.
   */
  function renderChips() {
    var all = '<button type="button" class="chip' + (!state.hang ? ' is-on' : '') + '" data-hang="">Tất cả</button>';
    $('fDevs').innerHTML = all + devs.map(function (d) {
      return '<button type="button" class="chip' + (state.hang === d.MaNPT ? ' is-on' : '') + '" data-hang="' + UI.esc(d.MaNPT) + '">' +
        UI.esc(d.TenNPT) + ' · ' + DB.gamesOf(d.MaNPT).length + '</button>';
    }).join('');
  }

  /* syncUrl: ghi bộ lọc hiện tại lên địa chỉ trang (không tải lại trang). */
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.hang) p.set('hang', state.hang);
    if (state.theLoai) p.set('theLoai', state.theLoai);
    if (state.sort !== 'diem') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', state.page);
    var qs = p.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) {}
  }

  /**
   * render: HÀM CHÍNH – lấy danh sách theo bộ lọc, cắt theo trang, vẽ lưới game + tiêu đề + số kết quả + nút phân trang.
   * scroll = true khi đổi trang (tự cuộn lên đầu danh sách).
   */
  function render(scroll) {
    var list = DB.searchGames({ q: state.q, hang: state.hang, theLoai: state.theLoai, sort: state.sort });
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    var from = (state.page - 1) * PER_PAGE;
    var slice = list.slice(from, from + PER_PAGE);

    /* Tiêu đề kết quả */
    var title = 'Tất cả games';
    if (state.q) title = 'Kết quả cho “' + state.q + '”';
    else if (state.hang) { var d = DB.nhaPhatTrien.get(state.hang); title = 'Games của ' + (d ? d.TenNPT : ''); }
    else if (state.theLoai) title = 'Thể loại: ' + state.theLoai;
    $('resultTitle').textContent = title;
    $('resultCount').innerHTML = list.length
      ? 'Hiển thị <strong>' + (from + 1) + '–' + (from + slice.length) + '</strong> trên <strong>' + list.length + '</strong> game'
      : '<strong>0</strong> game';

    $('gameGrid').innerHTML = slice.length
      ? slice.map(UI.gameCard).join('')
      : UI.emptyState('Không tìm thấy game nào', 'Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc để xem thêm kết quả.',
          '<button type="button" class="btn btn-primary" id="emptyClear">Xóa bộ lọc</button>');

    /* Phân trang */
    var pager = $('pager');
    if (pages <= 1) { pager.innerHTML = ''; }
    else {
      var h = '<button type="button" data-p="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + ' aria-label="Trang trước">' + UI.icon('chevronLeft') + '</button>';
      for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '" class="' + (i === state.page ? 'is-current' : '') + '"' + (i === state.page ? ' aria-current="page"' : '') + '>' + i + '</button>';
      h += '<button type="button" data-p="' + (state.page + 1) + '"' + (state.page === pages ? ' disabled' : '') + ' aria-label="Trang sau">' + UI.icon('chevronRight') + '</button>';
      pager.innerHTML = h;
    }

    renderChips();
    syncUrl();
    UI.refresh($('gameGrid'));
    if (scroll) {
      var top = document.querySelector('.result-bar').getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  /* clearAll: xóa mọi bộ lọc về mặc định. */
  function clearAll() {
    state.q = ''; state.hang = ''; state.theLoai = ''; state.sort = 'diem'; state.page = 1;
    $('fQ').value = ''; genreSel.value = ''; $('fSort').value = 'diem';
    render();
  }

  /**
   * GẮN SỰ KIỆN cho các ô lọc: gõ từ khóa (chờ 180ms), đổi thể loại, đổi sắp xếp, xóa lọc, bấm chip hãng, bấm số trang.
   */
  $('fQ').addEventListener('input', UI.debounce(function (e) { state.q = e.target.value.trim(); state.page = 1; render(); }, 180));
  genreSel.addEventListener('change', function () { state.theLoai = genreSel.value; state.page = 1; render(); });
  $('fSort').addEventListener('change', function (e) { state.sort = e.target.value; state.page = 1; render(); });
  $('fClear').addEventListener('click', clearAll);
  $('fDevs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-hang]'); if (!b) return;
    state.hang = b.dataset.hang; state.page = 1; render();
  });
  $('pager').addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]'); if (!b || b.disabled) return;
    state.page = parseInt(b.dataset.p, 10); render(true);
  });
  $('gameGrid').addEventListener('click', function (e) { if (e.target.closest('#emptyClear')) clearAll(); });

  render();
});
