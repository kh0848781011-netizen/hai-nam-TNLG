/**
 * ============================================================
 * HAI NAM TECHNOLOGIES — Main JavaScript
 * Bao gồm: Menu mobile, Scroll animation, Modal, Auth
 * ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // 1. Mobile Menu Toggle — với animation slide-down
    // ============================================================
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuBackdrop = document.getElementById('menu-backdrop');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = mobileMenu.classList.contains('open');
            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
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
    // 3. Service Card Animation (Anime.js) — Scroll reveal
    //    Hiệu ứng: phóng to nhẹ + trượt lên + fade in
    //    Kích hoạt khi người dùng cuộn đến #services
    // ============================================================
    const servicesSection = document.getElementById('services');
    const serviceCards = document.querySelectorAll('.service-card');
    let animeTriggered = false;

    if (servicesSection && serviceCards.length > 0 && typeof anime !== 'undefined') {
        const serviceObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                // Chỉ chạy 1 lần khi section lần đầu xuất hiện
                if (entry.isIntersecting && !animeTriggered) {
                    animeTriggered = true;

                    // Đặt trạng thái ban đầu: ẩn + thu nhỏ
                    serviceCards.forEach(card => {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.85) translateY(30px)';
                    });

                    // Anime.js: stagger animation — phóng to + trượt lên + fade in
                    anime({
                        targets: '.service-card',
                        opacity: [0, 1],
                        scale: [0.85, 1],
                        translateY: [30, 0],
                        easing: 'easeOutCubic',
                        duration: 800,
                        delay: anime.stagger(200),
                        begin: function() {
                            serviceObserver.unobserve(servicesSection);
                        },
                        complete: function() {
                            // Đánh dấu đã animate để reTriggerAnimations() biết
                            serviceCards.forEach(card => {
                                card.dataset.animated = 'true';
                            });
                        }
                    });
                }
            });
        }, { threshold: 0.15 });

        serviceObserver.observe(servicesSection);
    }

    // ============================================================
    // 4. FAQ Accordion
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
    // 5. Hero Animation (Anime.js) — Typewriter + stagger reveal
    //    Hiệu ứng: title trượt xuống, subtitle fade-in, CTA scale up
    // ============================================================
    const heroSection = document.getElementById('home');
    if (heroSection && typeof anime !== 'undefined') {
        // Luôn chạy animation — hero visible ngay khi load
        const heroTitle = heroSection.querySelector('[data-animate="hero-title"]');
        const heroSubtitle = heroSection.querySelector('[data-animate="hero-subtitle"]');
        const heroCta = heroSection.querySelector('[data-animate="hero-cta"]');

        // Đặt trạng thái ban đầu
        if (heroTitle) {
            heroTitle.style.opacity = '0';
            heroTitle.style.transform = 'translateY(-30px)';
        }
        if (heroSubtitle) {
            heroSubtitle.style.opacity = '0';
            heroSubtitle.style.transform = 'translateY(-20px)';
        }
        if (heroCta) {
            heroCta.style.opacity = '0';
            heroCta.style.transform = 'scale(0.9)';
        }

        // Tạo timeline animation cho hero
        const heroTimeline = anime.timeline({
            easing: 'easeOutCubic',
            complete: function() {
                // QUAN TRỌNG: Xóa inline transform sau animation
                // để không chặn CSS hover (.hover-lift:hover, .logo-img:hover)
                [heroTitle, heroSubtitle, heroCta].forEach(el => {
                    if (el) el.style.transform = '';
                });
            }
        });

        heroTimeline
            .add({
                targets: heroTitle,
                opacity: [0, 1],
                translateY: [-30, 0],
                duration: 800,
            })
            .add({
                targets: heroSubtitle,
                opacity: [0, 1],
                translateY: [-20, 0],
                duration: 600,
            }, '-=400') // Overlap với title
            .add({
                targets: heroCta,
                opacity: [0, 1],
                scale: [0.9, 1],
                duration: 500,
            }, '-=300'); // Overlap với subtitle
    }

    // ============================================================
    // 6. About Section Animation (Anime.js) — Image trái + Text phải
    //    Hiệu ứng: ảnh trượt từ trái, text trượt từ phải
    //    Kích hoạt khi scroll đến #about
    // ============================================================
    const aboutSection = document.getElementById('about');
    const aboutImage = document.querySelector('[data-animate="about-image"]');
    const aboutText = document.querySelector('[data-animate="about-text"]');
    let aboutTriggered = false;

    if (aboutSection && aboutImage && aboutText && typeof anime !== 'undefined') {
        const aboutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !aboutTriggered) {
                    aboutTriggered = true;

                    // Đặt trạng thái ban đầu
                    aboutImage.style.opacity = '0';
                    aboutImage.style.transform = 'translateX(-50px)';
                    aboutText.style.opacity = '0';
                    aboutText.style.transform = 'translateX(50px)';

                    // Anime.js stagger: image trái trước, text phải sau
                    anime({
                        targets: aboutImage,
                        opacity: [0, 1],
                        translateX: [-50, 0],
                        easing: 'easeOutCubic',
                        duration: 800,
                    });

                    anime({
                        targets: aboutText,
                        opacity: [0, 1],
                        translateX: [50, 0],
                        easing: 'easeOutCubic',
                        duration: 800,
                        delay: 300,
                        begin: function() {
                            aboutObserver.unobserve(aboutSection);
                        }
                    });
                }
            });
        }, { threshold: 0.15 });

        aboutObserver.observe(aboutSection);
    }

    // ============================================================
    // 7. FAQ Animation (Anime.js) — Stagger fade-in + slide-up
    //    Hiệu ứng: mỗi FAQ item xuất hiện lần lượt từ dưới lên
    //    Kích hoạt khi scroll đến #faq
    // ============================================================
    const faqSection = document.getElementById('faq');
    const faqItems = document.querySelectorAll('[data-animate="faq-item"]');
    let faqTriggered = false;

    if (faqSection && faqItems.length > 0 && typeof anime !== 'undefined') {
        const faqObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !faqTriggered) {
                    faqTriggered = true;

                    // Đặt trạng thái ban đầu
                    faqItems.forEach(item => {
                        item.style.opacity = '0';
                        item.style.transform = 'translateY(30px)';
                    });

                    // Anime.js stagger: từng item xuất hiện cách nhau 150ms
                    anime({
                        targets: '[data-animate="faq-item"]',
                        opacity: [0, 1],
                        translateY: [30, 0],
                        easing: 'easeOutCubic',
                        duration: 600,
                        delay: anime.stagger(150),
                        begin: function() {
                            faqObserver.unobserve(faqSection);
                        }
                    });
                }
            });
        }, { threshold: 0.1 });

        faqObserver.observe(faqSection);
    }

    // ============================================================
    // 8. Đóng modal bằng phím ESC
    // ============================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
});

// ============================================================
// 7. HÀM RE-TRIGGER ANIMATIONS — Giữ Animation ổn định
//    Gọi sau khi đóng modal để đảm bảo service cards
//    không bị mất hiệu ứng Anime.js
// ============================================================

/**
 * Đảm bảo các service-card luôn giữ trạng thái cuối của animation
 * và hover effects (.service-item:hover) hoạt động ổn định
 * sau khi modal đóng.
 *
 * Dùng requestAnimationFrame + force reflow để browser
 * tái tạo compositing layer cho will-change.
 */
function reTriggerAnimations() {
    requestAnimationFrame(() => {
        // ========== Bước 1: Khôi phục inline styles Anime.js ==========
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            const opacity = card.style.opacity;
            const transform = card.style.transform;
            // Nếu inline style bị mất (trống) và đã từng animate,
            // khôi phục trạng thái cuối: opacity=1, transform identity
            if ((!opacity || opacity === '') && card.dataset.animated === 'true') {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0) scale(1)';
            }
        });

        // ========== Bước 2: Force repaint để browser tạo lại compositing layer ==========
        // Đảm bảo hover trên .service-item hoạt động trở lại
        document.querySelectorAll('.service-item').forEach(item => {
            // Đọc offsetHeight để force reflow (không thay đổi style)
            void item.offsetHeight;
        });
    });
}

// ============================================================
// 8. HÀM ĐÓNG MODAL CÓ ANIMATIONEND
// ============================================================

/**
 * Đóng modal với animationend callback.
 * Sau khi animation fade-out kết thúc, mới ẩn hẳn modal
 * và unlock scroll + re-trigger animations.
 */
function closeModalWithTransition(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal || modal.classList.contains('hidden')) return;

    // Hàm xử lý sau khi animation kết thúc
    const onEnd = () => {
        modal.removeEventListener('animationend', onEnd);
        // QUAN TRỌNG: Nếu modal đã được mở lại trong lúc fade-out
        // (class fade-out bị xóa bởi open function), không ẩn modal
        if (!modal.classList.contains('fade-out')) return;
        // Xóa class fade-out trước khi hidden
        modal.classList.remove('fade-out');
        modal.classList.add('hidden');
        if (!isAnyModalOpen()) {
            lockScroll(false);
        }
        // Quan trọng: đảm bảo service cards hover hoạt động trở lại
        reTriggerAnimations();
    };

    modal.addEventListener('animationend', onEnd);

    // Kích hoạt fade-out bằng class (có pointer-events: none)
    // Không dùng inline style để tránh xóa CSS animation mặc định
    modal.classList.add('fade-out');
}

// ============================================================
// 9. MODAL: Hồ sơ năng lực
// ============================================================

/** Mở modal Hồ sơ năng lực */
function openProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) {
        // Cleanup class fade-out nếu còn sót (phòng trường hợp close chưa hoàn tất)
        modal.classList.remove('fade-out');
        modal.classList.remove('hidden');
        // Reset animation để replay fade-in
        modal.style.animation = 'none';
        // Force reflow
        void modal.offsetHeight;
        modal.style.animation = '';
    }
    lockScroll(true);
}

/** Đóng modal Hồ sơ năng lực (dùng animationend) */
function closeProfileModal() {
    closeModalWithTransition('profile-modal');
}

/**
 * Mở tài liệu .docx qua Google Docs Viewer (khi deploy)
 * hoặc mở trực tiếp (khi chạy local)
 */
function openDocxViewer() {
    const docxPath = 'assets/documents/hoso-nang-luc.docx';
    const fileUrl = window.location.origin + '/' + docxPath;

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
// 10. MODAL: Đăng nhập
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
        // Cleanup class fade-out nếu còn sót
        modal.classList.remove('fade-out');
        modal.classList.remove('hidden');
        modal.style.animation = 'none';
        void modal.offsetHeight;
        modal.style.animation = '';
    }
    lockScroll(true);
}

/** Đóng modal Đăng nhập (dùng animationend) */
function closeLoginModal() {
    closeModalWithTransition('login-modal');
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
// 11. MODAL: Đăng ký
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
        // Cleanup class fade-out nếu còn sót
        modal.classList.remove('fade-out');
        modal.classList.remove('hidden');
        modal.style.animation = 'none';
        void modal.offsetHeight;
        modal.style.animation = '';
    }
    lockScroll(true);
}

/** Đóng modal Đăng ký (dùng animationend) */
function closeRegisterModal() {
    closeModalWithTransition('register-modal');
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
// 12. HELPERS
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

// ============================================================
// 13. MOBILE MENU — Animation open/close
// ============================================================

/** Mở mobile menu với slide-down animation */
function openMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const backdrop = document.getElementById('menu-backdrop');
    if (menu) {
        menu.classList.add('open');
    }
    if (backdrop) {
        backdrop.classList.add('show');
    }
    lockScroll(true);
}

/** Đóng mobile menu với slide-up animation */
function closeMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    const backdrop = document.getElementById('menu-backdrop');
    if (menu) {
        menu.classList.remove('open');
    }
    if (backdrop) {
        backdrop.classList.remove('show');
    }
    lockScroll(false);
}

/** Đóng tất cả modal (ESC key) — dùng animationend */
function closeAllModals() {
    ['profile-modal', 'login-modal', 'register-modal'].forEach(id => {
        closeModalWithTransition(id);
    });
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

// ============================================================
// 14. CONTACT FORM — Validation & Submit via API
// ============================================================

/** Xử lý form liên hệ — validate + gửi API */
async function handleContact(event) {
    event.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const service = document.getElementById('contact-service').value;
    const message = document.getElementById('contact-message').value.trim();
    const errorEl = document.getElementById('contact-error');
    const successEl = document.getElementById('contact-success');
    const submitBtn = document.getElementById('contact-submit');

    // Guard chống double-click — nếu nút đang disabled, bỏ qua
    if (submitBtn.disabled) return false;

    const submitText = submitBtn.querySelector('span');

    // Ẩn thông báo cũ
    errorEl.classList.add('hidden');
    successEl.classList.add('hidden');

    // === Validation ===
    if (!name || name.length < 2) {
        showContactError('Vui lòng nhập họ tên (ít nhất 2 ký tự).');
        return false;
    }

    if (!phone) {
        showContactError('Vui lòng nhập số điện thoại.');
        return false;
    }

    // Validate SĐT Việt Nam: bắt đầu bằng 0, 9-10 số
    const phoneClean = phone.replace(/[\s\(\)\-]/g, '');
    if (!/^(?:84|0)[3-9][0-9]{8}$/.test(phoneClean)) {
        showContactError('Số điện thoại không hợp lệ.');
        return false;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showContactError('Email không hợp lệ.');
        return false;
    }

    // === Submit ===
    submitBtn.disabled = true;
    submitText.textContent = 'Đang gửi...';
    submitBtn.innerHTML = `
        <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <span>Đang gửi...</span>
    `;

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: sanitizeInput(name),
                phone: phoneClean,
                email: email ? sanitizeInput(email) : '',
                service: service,
                message: message ? sanitizeInput(message) : ''
            })
        });

        const data = await response.json();

        if (data.success) {
            successEl.classList.remove('hidden');
            successEl.textContent = data.message || 'Cảm ơn bạn! Chúng tôi sẽ liên hệ trong 24h.';
            document.getElementById('contact-form').reset();
            // Auto-hide sau 5s
            setTimeout(() => {
                successEl.classList.add('hidden');
            }, 5000);
        } else {
            showContactError(data.error || 'Không thể gửi yêu cầu. Vui lòng thử lại sau.');
        }
    } catch (err) {
        showContactError('Không thể kết nối đến máy chủ.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z">
                </path>
            </svg>
            <span>Gửi yêu cầu</span>
        `;
    }

    return false;
}

/** Hiển thị lỗi contact form */
function showContactError(message) {
    const errorEl = document.getElementById('contact-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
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

