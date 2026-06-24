/**
 * ============================================================
 * HAI NAM TECHNOLOGIES — Local Development Server
 *
 * Sử dụng Express.js để:
 *   - Phục vụ file tĩnh (HTML, CSS, JS, images)
 *   - Xử lý các API route (auth, contact, ...)
 *   - Proxy / functions/* cho Cloudflare Pages Functions (tuỳ chọn)
 *
 * Khởi chạy:
 *   npm install
 *   npm run dev
 *
 * Biến môi trường (xem .env.example):
 *   PORT=3000
 *   RESEND_API_KEY=re_xxx (cho chức năng contact form)
 * ============================================================
 *
 * ⚠️ BẢO MẬT ENV:
 *   - Local (dev):       process.env.RESEND_API_KEY  (từ .env file)
 *   - Cloudflare (prod): env.RESEND_API_KEY          (từ Dashboard)
 *   - KHÔNG BAO GIỜ hardcode key trong code.
 * ============================================================
 */

// ---- Thư viện ----
const express = require('express');
const path = require('path');
const fs = require('fs');
require('dotenv').config(); // Load .env vào process.env
const { Resend } = require('resend');

/**
 * MẪU: Cách đọc biến môi trường an toàn
 *
 * LOCAL (Express dev server):
 *   const apiKey = process.env.RESEND_API_KEY;
 *
 * CLOUDFLARE (Pages Functions / Workers):
 *   export async function onRequest({ env }) {
 *     const apiKey = env.RESEND_API_KEY;
 *   }
 *
 * Luôn kiểm tra key tồn tại trước khi dùng:
 *   if (!apiKey) throw new Error("Missing RESEND_API_KEY");
 */

// ---- Khởi tạo App ----
const app = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----

// Parse JSON & URL-encoded bodies cho API routes
app.use(express.json({ limit: '10kb' })); // Giới hạn kích thước body
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Security Headers (OWASP cơ bản)
app.use((req, res, next) => {
    // HSTS
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    // Chống clickjacking
    res.setHeader('X-Frame-Options', 'DENY');
    // Chống MIME sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Chống XSS (cũ, nhưng vẫn dùng cho IE legacy)
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // Referrer Policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // Permissions Policy
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    // Content Security Policy (CSP)
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdnjs.cloudflare.com https://static.cloudflareinsights.com; " +
        "style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdnjs.cloudflare.com https://fonts.googleapis.com; " +
        "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; " +
        "img-src 'self' data:; " +
        "connect-src 'self' https://static.cloudflareinsights.com; " +
        "frame-ancestors 'none'"
    );
    next();
});

// Cache Control cho file tĩnh
app.use('/assets', (req, res, next) => {
    const ext = path.extname(req.path).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.ico', '.svg', '.webp', '.css', '.js', '.pdf'].includes(ext)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
});

// Phục vụ file tĩnh từ thư mục gốc
app.use(express.static(path.join(__dirname, '..'), {
    setHeaders: (res, filePath) => {
        // Cache HTML ngắn
        if (path.extname(filePath) === '.html') {
            res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
        }
    }
}));

// ============================================================
// API ROUTES
// ============================================================

/**
 * POST /api/auth/login
 * Giả lập đăng nhập (chưa có DB — demo frontend)
 * Body: { username, password }
 */
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    // Validation cơ bản
    if (!username || !password) {
        return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    // TODO: Khi có Database thật, xác thực ở đây
    // Hiện tại giả lập thành công với tài khoản mẫu
    const DEMO_USER = {
        username: 'admin',
        password: 'hainam123',
        name: 'Admin Hải Nam'
    };

    if (username === DEMO_USER.username && password === DEMO_USER.password) {
        return res.json({
            success: true,
            message: 'Đăng nhập thành công!',
            user: { username: DEMO_USER.username, name: DEMO_USER.name }
        });
    }

    return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
});

/**
 * POST /api/auth/register
 * Giả lập đăng ký (chưa có DB — demo frontend)
 * Body: { name, email, username, password }
 */
app.post('/api/auth/register', (req, res) => {
    const { name, email, username, password } = req.body;

    // Validation
    if (!name || !email || !username || !password) {
        return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin.' });
    }

    if (password.length < 6) {
        return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Email không hợp lệ.' });
    }

    if (username.length < 3) {
        return res.status(400).json({ error: 'Tên đăng nhập phải có ít nhất 3 ký tự.' });
    }

    // TODO: Khi có Database thật, lưu user vào DB
    console.log('[Register] New user:', { name, email, username });

    return res.json({
        success: true,
        message: 'Đăng ký thành công! Vui lòng kiểm tra email để xác thực.'
    });
});

/**
 * POST /api/contact
 * Gửi email liên hệ qua Resend API
 * Body: { name, phone, email?, service?, message? }
 */
app.post('/api/contact', async (req, res) => {
    const { name, phone, email, service, message } = req.body;

    // --- Validation ---
    if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Vui lòng nhập họ tên.' });
    }

    if (!phone || !/^(?:84|0)[3-9][0-9]{8}$/.test(phone)) {
        return res.status(400).json({ error: 'Số điện thoại không hợp lệ.' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Email không hợp lệ.' });
    }

    // --- Kiểm tra Resend API key ---
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    const TO_EMAIL = process.env.TO_EMAIL || 'info@hainam.com.vn';
    const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@hainam.com.vn';

    if (!RESEND_API_KEY) {
        // Nếu không có key, giả lập thành công (dev mode)
        console.log('[Contact] DEV MODE — email would be sent:', { name, phone, email, service, message });
        return res.json({
            success: true,
            message: 'Cảm ơn bạn! Chúng tôi đã nhận được yêu cầu và sẽ liên hệ trong 24h.'
        });
    }

    try {
        const resend = new Resend(RESEND_API_KEY);

        // Map dịch vụ -> nhãn tiếng Việt
        const serviceLabels = {
            'thí-nghiệm-tba': 'Thí nghiệm & Kiểm định Trạm Biến Áp',
            'năng-lượng-mặt-trời': 'Hệ thống Năng lượng Mặt trời',
            'điện-trung-hạ-thế': 'Thiết kế & Thi công Điện Trung – Hạ thế',
            'tủ-điện': 'Tủ điện Công nghiệp (MSB, DB, ATS)',
            'sửa-chữa': 'Sửa chữa, Cải tạo & Nâng cấp',
            'khác': 'Khác',
        };
        const serviceLabel = serviceLabels[service] || 'Không xác định';

        // Email HTML template
        const emailHtml = `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
                <div style="background:linear-gradient(135deg,#003399,#002b7a);padding:24px 32px;text-align:center;">
                    <h1 style="color:#f59e0b;font-size:20px;margin:0;">HAI NAM TECHNOLOGIES</h1>
                    <p style="color:rgba(255,255,255,0.6);font-size:13px;">Yêu cầu tư vấn mới</p>
                </div>
                <div style="padding:24px 32px;">
                    <table style="width:100%;border-collapse:collapse;font-size:14px;">
                        <tr><td style="padding:8px 0;color:#64748b;width:120px;">Họ tên</td>
                            <td style="padding:8px 0;font-weight:600;color:#1e293b;">${name}</td></tr>
                        <tr><td style="padding:8px 0;color:#64748b;">SĐT</td>
                            <td style="padding:8px 0;font-weight:600;color:#1e293b;">${phone}</td></tr>
                        ${email ? `<tr><td style="padding:8px 0;color:#64748b;">Email</td>
                            <td style="padding:8px 0;font-weight:600;color:#1e293b;">${email}</td></tr>` : ''}
                        <tr><td style="padding:8px 0;color:#64748b;">Dịch vụ</td>
                            <td style="padding:8px 0;font-weight:600;color:#1e293b;">${serviceLabel}</td></tr>
                        ${message ? `<tr><td style="padding:8px 0;color:#64748b;vertical-align:top;">Nội dung</td>
                            <td style="padding:8px 0;color:#1e293b;">${message}</td></tr>` : ''}
                    </table>
                </div>
            </div>
        `;

        const { data, error } = await resend.emails.send({
            from: FROM_EMAIL,
            to: [TO_EMAIL],
            subject: `[HẢI NAM] Yêu cầu tư vấn từ ${name}`,
            html: emailHtml,
            reply_to: email || undefined,
        });

        if (error) {
            console.error('[Contact] Resend error:', error);
            return res.status(500).json({ error: 'Không thể gửi email. Vui lòng thử lại sau.' });
        }

        console.log('[Contact] Email sent:', data?.id);
        return res.json({
            success: true,
            message: 'Cảm ơn bạn! Chúng tôi đã nhận được yêu cầu và sẽ liên hệ trong 24h.',
            id: data?.id,
        });
    } catch (error) {
        console.error('[Contact] Error:', error);
        return res.status(500).json({ error: 'Lỗi máy chủ. Vui lòng thử lại sau.' });
    }
});

/**
 * GET /api/health
 * Health check cho monitoring
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// ============================================================
// FALLBACK: SPA support (cho các route không match)
// ============================================================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ============================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================
app.use((err, req, res, next) => {
    console.error('[Server Error]', err.stack || err.message || err);
    res.status(500).json({ error: 'Lỗi máy chủ nội bộ.' });
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════╗
║     HAI NAM TECHNOLOGIES — Dev Server           ║
║     Đang chạy tại: http://localhost:${PORT}        ║
╚══════════════════════════════════════════════════╝
    `);
});
