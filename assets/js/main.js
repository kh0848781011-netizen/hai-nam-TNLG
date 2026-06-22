/**
 * ============================================================
 * HAI NAM TECHNOLOGIES — Main JavaScript
 * Bao gồm: Menu mobile, Scroll animation, Modal, Auth
 * ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // 1. Mobile Menu Toggle
    // ============================================================
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // ============================================================
    // 2. Scroll Animation (Intersection Observer)
    // ============================================================
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('opacity-100', 'translate-y-0');
                entry.target.classList.remove('opacity-0', 'translate-y-10');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        el.classList.add('transition-all', 'duration-700', 'opacity-0', 'translate-y-10');
        observer.observe(el);
    });

    // ============================================================
    // 3. FAQ Accordion
    // ============================================================
    document.querySelectorAll('.faq-item').forEach(item => {
        const question = item.querySelector('.faq-question');
        if (!question) return;
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(i => {
                i.classList.remove('active');
            });
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // ============================================================
    // 5. Đóng modal bằng phím ESC
    // ============================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
});

// ============================================================
// 6. MODAL: Hồ sơ năng lực
// ============================================================

/** Mở modal Hồ sơ năng lực */
function openProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) {
        modal.classList.remove('hidden');
        // Reset animation để replay fade-in
        modal.style.animation = 'none';
        modal.offsetHeight;
        modal.style.animation = '';
    }
    lockScroll(true);
}

/** Đóng modal Hồ sơ năng lực */
function closeProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.classList.add('hidden');
    if (!isAnyModalOpen()) {
        lockScroll(false);
    }
}

/**
 * Mở tài liệu .docx qua Google Docs Viewer (khi deploy)
 * hoặc mở trực tiếp (khi chạy local)
 */
function openDocxViewer() {
    const docxPath = 'assets/documents/hoso-nang-luc.docx';
    const baseUrl = window.location.origin;
    const fileUrl = baseUrl + '/' + docxPath;

    // Kiểm tra nếu đang chạy local (localhost hoặc IP private)
    const hostname = window.location.hostname;
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0';

    if (isLocal) {
        // Local: mở trực tiếp file (trình duyệt sẽ tải về hoặc mở Word Online)
        window.open(fileUrl, '_blank', 'noopener,noreferrer');
    } else {
        // Deployed: dùng Google Docs Viewer để xem trực tiếp trên web
        const viewerUrl = 'https://docs.google.com/viewer?url=' + encodeURIComponent(fileUrl) + '&embedded=false';
        window.open(viewerUrl, '_blank', 'noopener,noreferrer');
    }
}

// ============================================================
// 7. MODAL: Đăng nhập
// ============================================================

/** Mở modal Đăng nhập */
function openLoginModal() {
    const modal = document.getElementById('login-modal');
    // Ẩn lỗi cũ
    const errorEl = document.getElementById('login-error');
    if (errorEl) {
        errorEl.classList.add('hidden');
        errorEl.textContent = '';
    }
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.animation = 'none';
        modal.offsetHeight;
        modal.style.animation = '';
    }
    lockScroll(true);
}

/** Đóng modal Đăng nhập */
function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.classList.add('hidden');
    if (!isAnyModalOpen()) {
        lockScroll(false);
    }
}

/** Xử lý form Đăng nhập — gọi API server */
async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    const submitBtn = event.target.querySelector('button[type="submit"]');

    // Validation cơ bản (OWASP: kiểm tra đầu vào phía client)
    if (!username) {
        showError(errorEl, 'Vui lòng nhập tên đăng nhập.');
        return false;
    }

    if (!password || password.length < 6) {
        showError(errorEl, 'Mật khẩu phải có ít nhất 6 ký tự.');
        return false;
    }

    // Disable nút submit gửi request
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang xử lý...';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: sanitizeInput(username), password })
        });

        const data = await response.json();

        if (data.success) {
            showError(errorEl, '');
            closeLoginModal();
        } else {
            showError(errorEl, data.error || 'Đăng nhập thất bại.');
        }
    } catch (err) {
        showError(errorEl, 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng nhập';
    }

    return false;
}

// ============================================================
// 8. MODAL: Đăng ký
// ============================================================

/** Mở modal Đăng ký */
function openRegisterModal() {
    const modal = document.getElementById('register-modal');
    // Ẩn thông báo cũ
    ['register-error', 'register-success'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
            el.textContent = '';
        }
    });
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.animation = 'none';
        modal.offsetHeight;
        modal.style.animation = '';
    }
}

/** Đóng modal Đăng ký */
function closeRegisterModal() {
    const modal = document.getElementById('register-modal');
    if (modal) modal.classList.add('hidden');
    if (!isAnyModalOpen()) {
        lockScroll(false);
    }
}

/** Xử lý form Đăng ký — gọi API server */
async function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm').value;
    const errorEl = document.getElementById('register-error');
    const successEl = document.getElementById('register-success');
    const submitBtn = event.target.querySelector('button[type="submit"]');

    // Clear previous messages
    errorEl.classList.add('hidden');
    successEl.classList.add('hidden');

    // Validation
    if (!name) {
        showError(errorEl, 'Vui lòng nhập họ và tên.');
        return false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError(errorEl, 'Email không hợp lệ.');
        return false;
    }

    if (!username || username.length < 3) {
        showError(errorEl, 'Tên đăng nhập phải có ít nhất 3 ký tự.');
        return false;
    }

    if (!password || password.length < 6) {
        showError(errorEl, 'Mật khẩu phải có ít nhất 6 ký tự.');
        return false;
    }

    if (password !== confirm) {
        showError(errorEl, 'Mật khẩu xác nhận không khớp.');
        return false;
    }

    // Disable nút submit
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang xử lý...';

    try {
        // Gọi API server
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: sanitizeInput(name),
                email: sanitizeInput(email),
                username: sanitizeInput(username),
                password
            })
        });

        const data = await response.json();

        if (data.success) {
            showSuccess(successEl, data.message || 'Đăng ký thành công!');
            document.getElementById('register-form').reset();
            // Tự động chuyển sang đăng nhập sau 2 giây
            setTimeout(() => {
                closeRegisterModal();
                openLoginModal();
            }, 2000);
        } else {
            showError(errorEl, data.error || 'Đăng ký thất bại.');
        }
    } catch (err) {
        showError(errorEl, 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký';
    }

    return false;
}

// ============================================================
// 9. HELPERS
// ============================================================

/** Chuyển từ Đăng nhập sang Đăng ký */
function switchToRegister() {
    closeLoginModal();
    openRegisterModal();
}

/** Chuyển từ Đăng ký sang Đăng nhập */
function switchToLogin() {
    closeRegisterModal();
    openLoginModal();
}

/** Khóa/mở khóa cuộn trang khi modal mở */
function lockScroll(lock) {
    if (lock) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/** Đóng tất cả modal */
function closeAllModals() {
    ['profile-modal', 'login-modal', 'register-modal'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
    lockScroll(false);
}

/** Kiểm tra có modal nào đang mở không */
function isAnyModalOpen() {
    return ['profile-modal', 'login-modal', 'register-modal'].some(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });
}

/** Toggle hiện/ẩn mật khẩu */
function togglePassword(inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (input.type === 'password') {
        input.type = 'text';
        // Đổi icon thành 'eye-off'
        btnEl.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
        </svg>`;
    } else {
        input.type = 'password';
        // Đổi icon thành 'eye'
        btnEl.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
        </svg>`;
    }
}

/** Escape HTML để chống XSS (OWASP XSS Prevention) */
function sanitizeInput(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/** Hiển thị lỗi */
function showError(el, message) {
    if (!el) return;
    if (message) {
        el.textContent = message;
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
        el.textContent = '';
    }
}

/** Hiển thị thành công */
function showSuccess(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
}

