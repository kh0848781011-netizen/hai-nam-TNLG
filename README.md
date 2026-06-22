# CÔNG TY TNHH KỸ THUẬT CÔNG NGHỆ HẢI NAM

Website chính thức — chuyên thí nghiệm, kiểm định trạm biến áp, năng lượng mặt trời, thiết kế & thi công điện trung hạ thế, tủ điện công nghiệp.

---

## Cấu trúc thư mục

```
hainam-technologies/
│
├── src/                          # Mã nguồn chính
│   ├── functions/
│   │   └── api/
│   │       └── contact.js        # Cloudflare Pages Function (gửi email)
│   └── server.js                 # Express dev server (chạy local)
│
├── assets/                       # Tài nguyên tĩnh
│   ├── css/
│   │   └── style.css             # Tuỳ chỉnh giao diện
│   ├── images/
│   │   ├── logo.png              # Logo chính
│   │   ├── logo-200.png          # Logo 200px
│   │   ├── logo-500.png          # Logo 500px
│   │   ├── HAI NAM TECHNOLOGIES.png
│   │   ├── Về Hải Nam.png        # Ảnh giới thiệu
│   │   └── LO GO Hai Nam.pdf     # Logo dạng PDF
│   ├── js/
│   │   └── main.js               # JavaScript chính
│   └── documents/
│       └── hoso-nang-luc.docx    # Hồ sơ năng lực công ty
│
├── docs/                         # Tài liệu nội bộ (không deploy)
│   └── ĐIỀU 1.docx               # Điều lệ công ty (nội bộ)
│
├── docker/                       # Cấu hình Docker (không deploy)
│   ├── docker-compose.yml
│   ├── Dockerfile
│   ├── .dockerignore
│   └── nginx.conf
│
├── index.html                    # Trang chủ (entry point)
├── _headers                      # Cloudflare Pages headers
├── .env                          # Biến môi trường local (KHÔNG commit)
├── .env.example                  # Mẫu biến môi trường
├── .dev.vars                     # Secrets local cho Wrangler
├── .gitignore
├── wrangler.toml                 # Cấu hình Cloudflare
├── package.json
└── README.md
```

---

## Hướng dẫn cài đặt

```bash
# 1. Clone repo
git clone https://github.com/your-org/hainam-technologies.git
cd hainam-technologies

# 2. Cài dependencies
npm install

# 3. Tạo file .env từ mẫu
cp .env.example .env
# Sau đó mở .env và điền API key thật

# 4. Chạy local dev server
npm run dev
```

Server chạy tại `http://localhost:3000`.

---

## Cách build và chạy

### Local dev (Node.js + Express)

```bash
# Dev server (tự động load .env)
npm run dev

# Hoặc trực tiếp
node src/server.js
```

Mọi logic server nằm trong `src/server.js`. Các route API được định nghĩa tại đây.

### Cloudflare Pages Functions

```bash
# Dev Functions local với Wrangler
npx wrangler pages dev . --bindings

# Deploy lên Cloudflare
npx wrangler pages deploy .
```

Pages Functions nằm trong `src/functions/api/`. Cloudflare tự động ánh xạ:
- `src/functions/api/contact.js` → `POST /api/contact`

---

## Tài liệu (Docs)

Tài liệu nội bộ đặt trong `docs/`:

| File | Mô tả | Bảo mật |
|---|---|---|
| `docs/ĐIỀU 1.docx` | Điều lệ / quy định công ty | Nội bộ — không phục vụ trên web |

Để mở tài liệu, mở trực tiếp từ thư mục `docs/` trên máy.

---

## Biến môi trường

Xem `.env.example` để biết danh sách đầy đủ.

**Quan trọng:** Không bao giờ commit `.env` lên Git. Secret phải được đặt trên Cloudflare Dashboard:
1. **Pages > your-project > Settings > Environment Variables**
2. Thêm `RESEND_API_KEY`, `TO_EMAIL`, `FROM_EMAIL`

---

## Deploy lên Cloudflare

```bash
# 1. Đẩy code lên Git
git add .
git commit -m "..."
git push origin main

# 2. Kết nối repo với Cloudflare Pages (làm 1 lần)
#    Dashboard > Pages > Create > Connect to Git

# 3. Mỗi lần git push → Cloudflare tự động build & deploy
```

---

## Ghi chú bảo mật

- `.env`, `.dev.vars` đã bị chặn trong `.gitignore`
- `ĐIỀU 1.docx` trong `docs/` là tài liệu nội bộ, **không được deploy** lên Cloudflare
- Docker config (`docker/`) để chạy local, không deploy lên Cloudflare
- Luôn kiểm tra `git status` trước khi commit để không lọt secret
