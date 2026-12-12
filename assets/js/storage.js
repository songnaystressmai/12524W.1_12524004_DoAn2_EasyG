/* ==========================================================
 * STORAGE.JS – LỚP LƯU TRỮ DỮ LIỆU (LocalStorage)
 *
 * Thay cho cơ sở dữ liệu: mọi dữ liệu (games, hãng, người dùng, review) được lưu dạng JSON trong
 * LocalStorage của trình duyệt, nên chỉ có hiệu lực trên máy/trình duyệt đang dùng.
 *
 * CÁCH DÙNG TỪ CÁC FILE KHÁC (biến toàn cục EasyG.DB):
 *   DB.games.all()          lấy tất cả games          DB.games.get('G001')   lấy 1 game theo mã
 *   DB.games.add(obj)       thêm (tự sinh mã mới)     DB.games.update(id, {…}) sửa      DB.games.remove(id) xóa
 *   (tương tự với DB.nhaPhatTrien, DB.nguoiDung, DB.danhGia)
 *   DB.searchGames({q, hang, theLoai, sort})  tìm kiếm / lọc / sắp xếp
 *   DB.addReview / removeReview / removeGame / removeUser / removeDeveloper  các thao tác có ràng buộc
 *   DB.addPreorder / removePreorder / hasPreorder / preordersOf / preorderCount  ĐẶT TRƯỚC game
 *
 * Muốn xóa sạch dữ liệu đã lưu: F12 → Application → Local Storage → xóa các khóa bắt đầu bằng "easyg_".
 ========================================================== */
(function () {
  'use strict';
  var E = window.EasyG = window.EasyG || {};

  /* Tên các khóa (key) lưu trong LocalStorage. Đổi tên ở đây nếu muốn tách dữ liệu với dự án khác. */
  var KEYS = {
    npt: 'easyg_nhaPhatTrien',
    game: 'easyg_games',
    user: 'easyg_nguoiDung',
    review: 'easyg_danhGia',
    pre: 'easyg_datTruoc',     // bảng ĐẶT TRƯỚC (mỗi người dùng một danh sách game đã đặt trước)
    ver: 'easyg_version'
  };

  /**
   * Bộ nhớ tạm: chỉ dùng khi trình duyệt CHẶN LocalStorage (chế độ riêng tư, cài đặt chặn cookie…).
   * Khi đó web vẫn chạy nhưng dữ liệu sẽ mất khi chuyển/tải lại trang (components.js sẽ hiện cảnh báo).
   */
  var memory = {};

  /* storageOK: LocalStorage có dùng được không (thử ghi rồi xóa một khóa thử). */
  var storageOK = (function () {
    try {
      localStorage.setItem('easyg_test', '1');
      localStorage.removeItem('easyg_test');
      return true;
    } catch (e) {
      return false;
    }
  })();

  /* Đọc 1 khóa và đổi từ chuỗi JSON về dữ liệu. Không có hoặc lỗi → trả null. */
  function read(key) {
    try {
      var raw = storageOK ? localStorage.getItem(key) : memory[key];
      return raw == null ? null : JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  /* Ghi dữ liệu (đổi sang chuỗi JSON). Trả true nếu ghi thành công. */
  function write(key, value) {
    try {
      var text = JSON.stringify(value);
      if (storageOK) localStorage.setItem(key, text);
      else memory[key] = text;
      return true;
    } catch (e) {
      console.error('[EasyG] Không ghi được dữ liệu:', e);
      return false;
    }
  }

  /**
   * Số phiên bản dữ liệu được lưu dạng chuỗi THÔ ("1.0.0"), khác với dữ liệu thường (JSON).
   * readVersion() vẫn nhận ra bản cũ từng lưu kèm dấu ngoặc kép ("\"1.0.0\"") nên không làm mất dữ liệu đã có.
   */
  function readVersion() {
    var raw = null;
    try { raw = storageOK ? localStorage.getItem(KEYS.ver) : memory[KEYS.ver]; } catch (e) {}
    return raw == null ? null : String(raw).replace(/^"|"$/g, '');
  }
  function writeVersion(v) {
    try {
      if (storageOK) localStorage.setItem(KEYS.ver, v);
      else memory[KEYS.ver] = v;
    } catch (e) {}
  }

  /* todayIso(): ngày hôm nay dạng 'năm-tháng-ngày' (ghi vào NgayDat khi đặt trước). */
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* Sao chép sâu 1 đối tượng (tránh sửa nhầm dữ liệu mẫu gốc). */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  /* Làm tròn 1 chữ số thập phân (9.75 → 9.8). */
  function round1(n) { return Math.round(n * 10) / 10; }

  /* Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu */
  /**
   * Chuẩn hóa chuỗi để so sánh: chữ thường + bỏ dấu tiếng Việt → tìm 'zelda' hay 'nhip pho co' đều ra kết quả.
   */
  function normalize(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').trim();
  }

  /* ---------- Bảng generic ---------- */
  /**
   * LỚP BẢNG DÙNG CHUNG cho 4 loại dữ liệu.
   * key = tên khóa lưu | idField = tên trường mã (MaGame…) | prefix = tiền tố mã (G…) | pad = số chữ số (G001 → 3).
   */
  function Table(key, idField, prefix, pad) {
    this.key = key; this.idField = idField; this.prefix = prefix; this.pad = pad;
  }
  /* all(): lấy toàn bộ bản ghi của bảng. */
  Table.prototype.all = function () { return read(this.key) || []; };
  /* save(list): ghi đè toàn bộ bảng. */
  Table.prototype.save = function (list) { return write(this.key, list); };
  /* get(id): lấy 1 bản ghi theo mã, không có → null. */
  Table.prototype.get = function (id) {
    var f = this.idField;
    return this.all().filter(function (x) { return x[f] === id; })[0] || null;
  };
  /* nextId(): sinh mã mới = mã lớn nhất hiện có + 1 (ví dụ G014 → G015). */
  Table.prototype.nextId = function () {
    var f = this.idField, p = this.prefix, max = 0;
    this.all().forEach(function (x) {
      var n = parseInt(String(x[f]).replace(p, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return p + String(max + 1).padStart(this.pad, '0');
  };
  /* add(obj): thêm bản ghi mới (tự gán mã nếu chưa có). */
  Table.prototype.add = function (obj) {
    var list = this.all();
    if (!obj[this.idField]) obj[this.idField] = this.nextId();
    list.push(obj);
    this.save(list);
    return obj;
  };
  /* update(id, patch): chỉ ghi đè các trường có trong patch, giữ nguyên trường còn lại. */
  Table.prototype.update = function (id, patch) {
    var f = this.idField, found = null;
    var list = this.all().map(function (x) {
      if (x[f] === id) { found = Object.assign({}, x, patch); return found; }
      return x;
    });
    this.save(list);
    return found;
  };
  /* remove(id): xóa bản ghi theo mã (chưa xử lý ràng buộc – xem các hàm DB.remove… bên dưới). */
  Table.prototype.remove = function (id) {
    var f = this.idField;
    this.save(this.all().filter(function (x) { return x[f] !== id; }));
  };

  /* ĐỐI TƯỢNG DB: 4 bảng tương ứng 4 lớp thực thể trong báo cáo. */
  var DB = E.DB = {
    keys: KEYS,
    normalize: normalize,
    nhaPhatTrien: new Table(KEYS.npt, 'MaNPT', 'NPT', 2),
    games: new Table(KEYS.game, 'MaGame', 'G', 3),
    nguoiDung: new Table(KEYS.user, 'MaND', 'ND', 2),
    danhGia: new Table(KEYS.review, 'MaDG', 'DG', 3),
    /* ĐẶT TRƯỚC (lớp DatTruoc): mỗi bản ghi = 1 người dùng đã đặt trước 1 game. Trường: MaDT, MaND, MaGame, NgayDat. */
    datTruoc: new Table(KEYS.pre, 'MaDT', 'DT', 3),
    /* storageOK = false nghĩa là trình duyệt đang chặn LocalStorage (dữ liệu sẽ không được giữ). */
    storageOK: storageOK
  };

  /* ---------- Khởi tạo / khôi phục dữ liệu mẫu ---------- */
  /**
   * reset(): xóa dữ liệu hiện tại và nạp lại dữ liệu mẫu từ data.js (nút 'Khôi phục dữ liệu mẫu' trong admin gọi hàm này).
   */
  DB.reset = function () {
    var s = E.SEED;
    write(KEYS.npt, clone(s.nhaPhatTrien));
    write(KEYS.game, clone(s.games));
    write(KEYS.user, clone(s.nguoiDung));
    write(KEYS.review, clone(s.danhGia));
    write(KEYS.pre, clone(s.datTruoc || []));
    writeVersion(s.version);
    DB.games.all().forEach(function (g) { DB.recalc(g.MaGame); });
  };

  /**
   * init(): chạy mỗi lần mở trang. Nạp lại dữ liệu mẫu (xóa dữ liệu đã lưu) CHỈ KHI:
   *   - lần đầu (chưa có dữ liệu), HOẶC
   *   - số "version" trong data.js khác bản đã lưu (bạn vừa sửa data.js và đổi version), HOẶC
   *   - địa chỉ trang có ?reset=1 (ví dụ index.html?reset=1) – tiện khi thử nghiệm.
   * Còn lại giữ nguyên dữ liệu: review, đặt trước, tài khoản đăng ký mới, thay đổi trong admin…
   */
  DB.init = function () {
    if (!E.SEED) return;
    var seed = E.SEED;

    var wantReset = false;
    try { wantReset = new URLSearchParams(location.search).get('reset') === '1'; } catch (e) {}

    var needSeed = wantReset || readVersion() !== seed.version ||
      !read(KEYS.game) || !read(KEYS.npt) || !read(KEYS.user) || !read(KEYS.review);

    if (needSeed) {
      DB.reset();
      /* Bỏ ?reset=1 khỏi địa chỉ để lần tải lại sau không nạp lại dữ liệu mẫu nữa. */
      if (wantReset) {
        try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
      }
    } else if (read(KEYS.pre) === null) {
      /* Bảng đặt trước được thêm sau này: chưa có thì tạo từ dữ liệu mẫu, KHÔNG đụng tới dữ liệu cũ. */
      write(KEYS.pre, clone(seed.datTruoc || []));
    }
  };

  /* ---------- Truy vấn nghiệp vụ ---------- */
  /* gamesOf(maNPT): danh sách game của một hãng. */
  DB.gamesOf = function (maNPT) {
    return DB.games.all().filter(function (g) { return g.MaNPT === maNPT; });
  };
  /* reviewsOf(maGame): các review của một game, mới nhất xếp trên. */
  DB.reviewsOf = function (maGame) {
    return DB.danhGia.all()
      .filter(function (r) { return r.MaGame === maGame; })
      .sort(function (a, b) { return (b.NgayDang + b.MaDG).localeCompare(a.NgayDang + a.MaDG); });
  };
  /* genres(): danh sách thể loại không trùng (đổ vào ô chọn thể loại ở trang Games). */
  DB.genres = function () {
    var set = {};
    DB.games.all().forEach(function (g) { if (g.TheLoai) set[g.TheLoai] = true; });
    return Object.keys(set).sort(function (a, b) { return a.localeCompare(b, 'vi'); });
  };
  /* devScore(maNPT): điểm trung bình các game của hãng. */
  DB.devScore = function (maNPT) {
    var gs = DB.gamesOf(maNPT);
    if (!gs.length) return 0;
    return round1(gs.reduce(function (s, g) { return s + (Number(g.DiemDanhGia) || 0); }, 0) / gs.length);
  };

  /* Tìm kiếm theo tên + lọc theo hãng/thể loại + sắp xếp */
  /**
   * searchGames(opt): TÌM KIẾM + LỌC + SẮP XẾP games.
   * opt.q = từ khóa trong tên | opt.hang = mã hãng | opt.theLoai = thể loại | opt.sort = 'diem' (điểm cao) | 'moi' (mới phát hành) | 'ten' (A→Z).
   */
  DB.searchGames = function (opt) {
    opt = opt || {};
    var q = normalize(opt.q);
    var list = DB.games.all().filter(function (g) {
      if (opt.hang && g.MaNPT !== opt.hang) return false;
      if (opt.theLoai && g.TheLoai !== opt.theLoai) return false;
      if (q && normalize(g.TenGame).indexOf(q) === -1) return false;
      return true;
    });
    var sort = opt.sort || 'diem';
    list.sort(function (a, b) {
      if (sort === 'moi') return String(b.NgayPhatHanh).localeCompare(String(a.NgayPhatHanh));
      if (sort === 'ten') return a.TenGame.localeCompare(b.TenGame, 'vi');
      return (Number(b.DiemDanhGia) || 0) - (Number(a.DiemDanhGia) || 0);
    });
    return list;
  };

  /* Tính lại điểm đánh giá của game từ các review */
  /**
   * recalc(maGame): tính lại điểm game = trung bình điểm các review. Game chưa có review thì giữ nguyên điểm đang có.
   */
  DB.recalc = function (maGame) {
    var rs = DB.danhGia.all().filter(function (r) { return r.MaGame === maGame; });
    if (!rs.length) return;
    var avg = rs.reduce(function (s, r) { return s + Number(r.DiemSo); }, 0) / rs.length;
    DB.games.update(maGame, { DiemDanhGia: round1(avg) });
  };

  /* ---------- Thao tác có ràng buộc ---------- */
  /* addReview(r): thêm review rồi tự tính lại điểm game. */
  DB.addReview = function (r) {
    var saved = DB.danhGia.add(r);
    DB.recalc(r.MaGame);
    return saved;
  };
  /* removeReview(maDG): xóa review rồi tự tính lại điểm game. */
  DB.removeReview = function (maDG) {
    var r = DB.danhGia.get(maDG);
    DB.danhGia.remove(maDG);
    if (r) DB.recalc(r.MaGame);
  };
  /* removeGame(maGame): xóa game VÀ xóa luôn các review + lượt đặt trước của game đó. */
  DB.removeGame = function (maGame) {
    DB.danhGia.save(DB.danhGia.all().filter(function (r) { return r.MaGame !== maGame; }));
    DB.datTruoc.save(DB.datTruoc.all().filter(function (x) { return x.MaGame !== maGame; }));
    DB.games.remove(maGame);
  };
  /* removeUser(maND): xóa người dùng VÀ review + danh sách đặt trước của họ, rồi tính lại điểm các game bị ảnh hưởng. */
  DB.removeUser = function (maND) {
    var affected = {};
    DB.danhGia.all().forEach(function (r) { if (r.MaND === maND) affected[r.MaGame] = true; });
    DB.danhGia.save(DB.danhGia.all().filter(function (r) { return r.MaND !== maND; }));
    DB.datTruoc.save(DB.datTruoc.all().filter(function (x) { return x.MaND !== maND; }));
    DB.nguoiDung.remove(maND);
    Object.keys(affected).forEach(DB.recalc);
  };
  /**
   * removeDeveloper(maNPT): KHÔNG cho xóa hãng còn game (trả về {ok:false, msg}). Muốn xóa phải xóa/chuyển game trước.
   */
  DB.removeDeveloper = function (maNPT) {
    var n = DB.gamesOf(maNPT).length;
    if (n > 0) return { ok: false, msg: 'Hãng này còn ' + n + ' game. Hãy xóa hoặc chuyển các game sang hãng khác trước.' };
    DB.nhaPhatTrien.remove(maNPT);
    return { ok: true };
  };

  /* ---------- Đặt trước game ---------- */
  /* preordersOf(maND): danh sách đặt trước của 1 người dùng, mới đặt xếp trên. */
  DB.preordersOf = function (maND) {
    return DB.datTruoc.all()
      .filter(function (x) { return x.MaND === maND; })
      .sort(function (a, b) { return (b.NgayDat + b.MaDT).localeCompare(a.NgayDat + a.MaDT); });
  };
  /* hasPreorder(maND, maGame): người dùng này đã đặt trước game này chưa? */
  DB.hasPreorder = function (maND, maGame) {
    return DB.datTruoc.all().some(function (x) { return x.MaND === maND && x.MaGame === maGame; });
  };
  /* preorderCount(maGame): có bao nhiêu người đã đặt trước game này. */
  DB.preorderCount = function (maGame) {
    return DB.datTruoc.all().filter(function (x) { return x.MaGame === maGame; }).length;
  };
  /* addPreorder(maND, maGame): đặt trước (mỗi người chỉ đặt 1 lần cho mỗi game – đặt lại thì giữ bản cũ). */
  DB.addPreorder = function (maND, maGame) {
    var old = DB.datTruoc.all().filter(function (x) { return x.MaND === maND && x.MaGame === maGame; })[0];
    return old || DB.datTruoc.add({ MaND: maND, MaGame: maGame, NgayDat: todayIso() });
  };
  /* removePreorder(maND, maGame): hủy đặt trước. */
  DB.removePreorder = function (maND, maGame) {
    DB.datTruoc.save(DB.datTruoc.all().filter(function (x) { return !(x.MaND === maND && x.MaGame === maGame); }));
  };

  /* stats(): đếm số game, hãng, review, người dùng, lượt đặt trước (hiện ở trang chủ + Tổng quan admin). */
  DB.stats = function () {
    return {
      games: DB.games.all().length,
      devs: DB.nhaPhatTrien.all().length,
      reviews: DB.danhGia.all().length,
      users: DB.nguoiDung.all().length,
      pre: DB.datTruoc.all().length
    };
  };

  DB.init();
})();
