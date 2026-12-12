/* ==========================================================
 * AUTH.JS – ĐĂNG NHẬP / PHÂN QUYỀN (giả lập)
 *
 * Kiểm tra tên đăng nhập + mật khẩu trong dữ liệu (DB.nguoiDung) rồi lưu mã người dùng vào LocalStorage
 * (khóa "easyg_session") để biết ai đang đăng nhập. Không có máy chủ nên chỉ phù hợp phạm vi đồ án.
 *
 * Dùng ở các file khác: EasyG.Auth.current() (người đang đăng nhập hoặc null), Auth.isAdmin(), Auth.logout(),
 * Auth.login(tk, mk), Auth.register({HoTen, TenDangNhap, Email, MatKhau}), Auth.checkRegister(info).
 * Hai vai trò: Auth.ADMIN ('Admin') và Auth.USER ('Người dùng'). Đổi tên vai trò phải đổi cả trong data.js.
 ========================================================== */
(function () {
  'use strict';
  var E = window.EasyG = window.EasyG || {};
  /* Tên khóa lưu phiên đăng nhập. */
  var SESSION = 'easyg_session';

  /* setSession(maND): ghi nhớ ai đang đăng nhập (dùng chung cho login và register). */
  function setSession(maND) {
    try { localStorage.setItem(SESSION, maND); } catch (e) {}
  }

  var Auth = E.Auth = {
    ADMIN: 'Admin',
    USER: 'Người dùng',

    /* Trả về người dùng nếu hợp lệ, ngược lại null */
    login: function (tenDangNhap, matKhau) {
      var u = E.DB.nguoiDung.all().filter(function (x) {
        return x.TenDangNhap.toLowerCase() === String(tenDangNhap).trim().toLowerCase() && x.MatKhau === matKhau;
      })[0];
      if (!u) return null;
      setSession(u.MaND);
      return u;
    },
    /**
     * checkRegister(info): KIỂM TRA dữ liệu đăng ký (chưa tạo tài khoản). info = { HoTen, TenDangNhap, Email, MatKhau }.
     * Trả về đối tượng lỗi { tênTrường: 'thông báo' } – rỗng {} nghĩa là hợp lệ.
     * Quy tắc: họ tên ≥ 2 ký tự | tên đăng nhập 3–30 ký tự (chữ không dấu, số, . _) không trùng |
     *          email đúng định dạng và không trùng | mật khẩu ≥ 4 ký tự. Sửa quy tắc tại đây.
     */
    checkRegister: function (info) {
      var errors = {};
      var all = E.DB.nguoiDung.all();
      var hoTen = String(info.HoTen || '').trim();
      var tk = String(info.TenDangNhap || '').trim();
      var email = String(info.Email || '').trim();
      var mk = String(info.MatKhau || '');

      if (hoTen.length < 2) errors.HoTen = 'Vui lòng nhập họ và tên (ít nhất 2 ký tự).';

      if (!/^[A-Za-z0-9_.]{3,30}$/.test(tk)) errors.TenDangNhap = 'Gồm 3–30 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới.';
      else if (all.some(function (x) { return x.TenDangNhap.toLowerCase() === tk.toLowerCase(); })) errors.TenDangNhap = 'Tên đăng nhập này đã có người dùng.';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.Email = 'Email chưa hợp lệ.';
      else if (all.some(function (x) { return x.Email.toLowerCase() === email.toLowerCase(); })) errors.Email = 'Email này đã được đăng ký.';

      if (mk.length < 4) errors.MatKhau = 'Mật khẩu cần ít nhất 4 ký tự.';
      return errors;
    },

    /**
     * register(info): ĐĂNG KÝ tài khoản mới – vai trò luôn là 'Người dùng' – và tự đăng nhập nếu thành công.
     * Trả về { ok: true, user } hoặc { ok: false, errors: { tênTrường: 'thông báo lỗi', … } }.
     */
    register: function (info) {
      var errors = Auth.checkRegister(info);
      if (Object.keys(errors).length) return { ok: false, errors: errors };

      var user = E.DB.nguoiDung.add({
        TenDangNhap: String(info.TenDangNhap).trim(),
        MatKhau: String(info.MatKhau),
        HoTen: String(info.HoTen).trim(),
        Email: String(info.Email).trim(),
        VaiTro: Auth.USER
      });
      setSession(user.MaND);
      return { ok: true, user: user };
    },
    /* logout(): đăng xuất = xóa phiên đăng nhập. */
    logout: function () { try { localStorage.removeItem(SESSION); } catch (e) {} },
    /**
     * current(): trả về người đang đăng nhập (đọc lại từ DB nên luôn là dữ liệu mới nhất), chưa đăng nhập → null.
     */
    current: function () {
      var id = null;
      try { id = localStorage.getItem(SESSION); } catch (e) {}
      return id ? E.DB.nguoiDung.get(id) : null;
    },
    /* isAdmin(): true nếu người đang đăng nhập có vai trò Admin. */
    isAdmin: function () { var u = Auth.current(); return !!u && u.VaiTro === Auth.ADMIN; },
    /* Chặn truy cập trang quản trị nếu không phải Admin */
    requireAdmin: function () {
      if (!Auth.isAdmin()) {
        location.replace('login.html?next=' + encodeURIComponent('admin.html') + '&need=admin');
        return false;
      }
      return true;
    }
  };
})();
