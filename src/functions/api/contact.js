// ============================================================
// HAI NAM TECHNOLOGIES — API Contact Form
// Cloudflare Pages Function (Workers runtime)
// Gửi email từ form liên hệ qua Resend REST API
// ============================================================

/**
 * Helper: tạo response JSON với CORS headers
 */
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

/**
 * Kiểm tra số điện thoại Việt Nam hợp lệ
 */
function isValidVietnamesePhone(phone) {
  return /(84|0)[3-9][0-9]{8}$/.test(phone.replace(/[\s\(\)\-]/g, ""));
}

/**
 * Kiểm tra email hợp lệ
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Escape HTML để tránh XSS
 */
function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Xử lý request — hỗ trợ CORS preflight (OPTIONS) và POST
 */
export async function onRequest(context) {
  const { request, env } = context;

  // --- CORS preflight ---
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  // --- Chỉ chấp nhận POST ---
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    // Parse form data (hỗ trợ JSON & form-urlencoded)
    let formData;
    const contentType = request.headers.get("Content-Type") || "";

    if (contentType.includes("application/json")) {
      formData = await request.json();
    } else {
      const raw = await request.text();
      formData = Object.fromEntries(new URLSearchParams(raw));
    }

    const { name, phone, email, service, message } = formData;

    // --- Validation ---
    if (!name || !name.trim()) {
      return jsonResponse({ error: "Vui lòng nhập họ tên." }, 400);
    }

    if (!phone || !isValidVietnamesePhone(phone)) {
      return jsonResponse({ error: "Số điện thoại không hợp lệ." }, 400);
    }

    if (email && !isValidEmail(email)) {
      return jsonResponse({ error: "Email không hợp lệ." }, 400);
    }

    // --- Kiểm tra Resend API key ---
    const RESEND_API_KEY = env.RESEND_API_KEY;
    const TO_EMAIL = env.TO_EMAIL || "info@hainam.tech";
    const FROM_EMAIL = env.FROM_EMAIL || "noreply@hainam.tech";

    if (!RESEND_API_KEY) {
      console.error("Missing RESEND_API_KEY environment variable");
      return jsonResponse({ error: "Server configuration error." }, 500);
    }

    // Map dịch vụ -> nhãn tiếng Việt
    const serviceLabels = {
      "thí-nghiệm-tba": "Thí nghiệm & Kiểm định Trạm Biến Áp",
      "năng-lượng-mặt-trời": "Hệ thống Năng lượng Mặt trời",
      "điện-trung-hạ-thế": "Thiết kế & Thi công Điện Trung – Hạ thế",
      "tủ-điện": "Tủ điện Công nghiệp (MSB, DB, ATS)",
      "sửa-chữa": "Sửa chữa, Cải tạo & Nâng cấp",
      "khác": "Khác",
    };
    const serviceLabel = serviceLabels[service] || "Không xác định";

    // --- HTML email template (branded) ---
    const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:'Inter',Arial,sans-serif;background:#f5f5f5;padding:24px;margin:0;">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#003399,#002b7a);padding:24px 32px;text-align:center;">
      <h1 style="color:#f59e0b;font-size:20px;margin:0;">HAI NAM TECHNOLOGIES</h1>
      <p style="color:rgba(255,255,255,0.6);font-size:13px;margin:4px 0 0;">Yêu cầu tư vấn mới</p>
    </div>
    <div style="padding:24px 32px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;color:#64748b;width:120px;">Họ tên</td><td style="padding:8px 0;font-weight:600;color:#1e293b;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b;">SĐT</td><td style="padding:8px 0;font-weight:600;color:#1e293b;"><a href="tel:${phone}" style="color:#003399;">${escapeHtml(phone)}</a></td></tr>
        ${email ? `<tr><td style="padding:8px 0;color:#64748b;">Email</td><td style="padding:8px 0;font-weight:600;color:#1e293b;"><a href="mailto:${email}" style="color:#003399;">${escapeHtml(email)}</a></td></tr>` : ""}
        <tr><td style="padding:8px 0;color:#64748b;">Dịch vụ</td><td style="padding:8px 0;font-weight:600;color:#1e293b;">${escapeHtml(serviceLabel)}</td></tr>
        ${message ? `<tr><td style="padding:8px 0;color:#64748b;vertical-align:top;">Nội dung</td><td style="padding:8px 0;color:#1e293b;">${escapeHtml(message)}</td></tr>` : ""}
      </table>
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
      <p style="color:#94a3b8;font-size:12px;margin:0;">Yêu cầu được gửi từ website HAI NAM TECHNOLOGIES — hainam.tech</p>
    </div>
  </div>
</body>
</html>`;

    // --- Gửi email qua Resend REST API ---
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject: `[HẢI NAM] Yêu cầu tư vấn từ ${name}`,
        html: emailHtml,
        reply_to: email ? [email] : undefined,
      }),
    });

    const resendData = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error("Resend API error:", resendData);
      return jsonResponse(
        { error: "Không thể gửi email. Vui lòng thử lại sau." },
        500
      );
    }

    // --- Success ---
    return jsonResponse({
      success: true,
      message: "Cảm ơn bạn! Chúng tôi đã nhận được yêu cầu và sẽ liên hệ trong 24h.",
      id: resendData.id,
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return jsonResponse(
      { error: "Lỗi máy chủ. Vui lòng thử lại sau." },
      500
    );
  }
}
