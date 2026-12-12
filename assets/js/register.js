/* ==========================================================
 * REGISTER.JS – TRANG ĐĂNG KÝ TÀI KHOẢN (register.html)
 *
 * Thu thập họ tên, tên đăng nhập, email, mật khẩu (+ nhập lại mật khẩu) rồi gọi Auth.register (auth.js).
 * Quy tắc kiểm tra nằm trong Auth.register; file này chỉ lo phần hiển thị lỗi và chuyển trang.
 * Đăng ký thành công → tài khoản mới (vai trò 'Người dùng') được lưu vào LocalStorage, tự đăng nhập,
 * rồi chuyển về trang đang xem trước đó (?next=…) hoặc trang chủ.
 ========================================================== */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var E = window.EasyG, UI = E.UI, Auth = E.Auth;
  var $ = function (id) { return document.getElementById(id); };

  var form = $('registerForm');
  var fields = { HoTen: $('rName'), TenDangNhap: $('rUser'), Email: $('rMail'), MatKhau: $('rPass'), XacNhan: $('rPass2') };

  /* safeNext(): chỉ cho quay về trang nội bộ dạng 'ten-trang.html?…' (chặn chuyển hướng ra trang lạ). */
  function safeNext() {
    var n = UI.param('next') || '';
    return /^[a-z0-9\-]+\.html(\?[a-zA-Z0-9=&%_\-]*)?$/i.test(n) ? n : '';
  }

  /* Đã đăng nhập rồi thì không cần đăng ký nữa. */
  var cur = Auth.current();
  if (cur) { location.replace(safeNext() || (cur.VaiTro === Auth.ADMIN ? 'admin.html' : 'index.html')); return; }

  /* Link "Đã có tài khoản? Đăng nhập" giữ lại tham số next. */
  var toLogin = $('toLogin');
  if (toLogin && UI.param('next')) toLogin.href = 'login.html?next=' + encodeURIComponent(UI.param('next'));

  /* Nút con mắt hiện/ẩn mật khẩu (cho cả 2 ô mật khẩu). */
  document.querySelectorAll('.toggle-eye').forEach(function (eye) {
    var input = $(eye.dataset.target);
    eye.innerHTML = UI.icon('eye');
    eye.addEventListener('click', function () {
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      eye.innerHTML = UI.icon(show ? 'eyeOff' : 'eye');
    });
  });

  /* setErr(input, text): hiện / xóa thông báo lỗi dưới một ô nhập. */
  function setErr(input, text) {
    var f = input.closest('.field');
    f.classList.toggle('has-error', !!text);
    f.querySelector('.field-error').textContent = text || '';
  }
  /* Gõ lại vào ô nào thì xóa lỗi của ô đó. */
  form.addEventListener('input', function (e) { if (e.target.closest('.field')) setErr(e.target, ''); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    Object.keys(fields).forEach(function (k) { setErr(fields[k], ''); });

    var info = {
      HoTen: fields.HoTen.value,
      TenDangNhap: fields.TenDangNhap.value,
      Email: fields.Email.value,
      MatKhau: fields.MatKhau.value
    };

    /* 1) Kiểm tra dữ liệu (chưa tạo tài khoản) + kiểm tra mật khẩu nhập lại. */
    var errors = Auth.checkRegister(info);
    if (fields.MatKhau.value !== fields.XacNhan.value) errors.XacNhan = 'Mật khẩu nhập lại chưa khớp.';

    var keys = Object.keys(errors);
    if (keys.length) {
      keys.forEach(function (k) { setErr(fields[k], errors[k]); });
      fields[keys[0]].focus();
      UI.toast('Vui lòng kiểm tra lại các ô báo lỗi.', 'error');
      return;
    }

    /* 2) Hợp lệ → tạo tài khoản, lưu LocalStorage và tự đăng nhập. */
    var result = Auth.register(info);

    UI.toast('Đăng ký thành công! Chào mừng ' + result.user.HoTen + ' đến với EasyG.', 'success', 3600);
    setTimeout(function () { location.href = safeNext() || 'index.html'; }, 900);
  });
});
