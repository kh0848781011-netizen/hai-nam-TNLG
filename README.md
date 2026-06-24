# HAI NAM TECHNOLOGIES — Official Website

**Hai Nam Technologies Co., Ltd.** is a Vietnamese electrical engineering company specializing in transformer station testing & inspection, solar energy solutions, medium/low-voltage electrical design & construction, and industrial electrical panels.

This is the official company website — a static site deployed on **Cloudflare Pages** with a Node.js/Express local development server.

---

## Project Structure

```
hainam-technologies/
│
├── assets/                       # Static assets
│   ├── css/style.css             # Custom stylesheets
│   ├── js/main.js                # Main JavaScript
│   ├── images/                   # Images (logo, about photos, ...)
│   └── documents/                # Documents (hoso-nang-luc.docx)
│
├── src/                          # Source code
│   ├── functions/api/contact.js  # Cloudflare Pages Function (email via Resend)
│   └── server.js                 # Express dev server
│
├── index.html                    # Main entry point
├── _headers                      # Cloudflare Pages headers config
├── .env                          # Local environment variables (DO NOT COMMIT)
├── .env.example                  # Environment variables template
├── .gitignore
├── wrangler.toml                 # Cloudflare configuration
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **Wrangler CLI** (for Cloudflare deployment): `npm install -g wrangler`

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Create .env file from template
cp .env.example .env
# Then open .env and add your real API keys (RESEND_API_KEY, etc.)

# 3. Start the dev server
npm run dev

# 4. Open browser at:
#    http://localhost:3000
```

The server uses **Express.js** to serve static files from the root directory and API routes under `/api/*`.

---

## Production Deployment (Cloudflare Pages)

### Manual Deployment

```bash
# 1. Install Wrangler (if not already installed)
npm install -g wrangler

# 2. Authenticate with Cloudflare
wrangler login

# 3. Deploy
npx wrangler pages deploy .
```

### Git-based Auto Deployment

1. Push code to GitHub/GitLab
2. Go to **Cloudflare Dashboard > Pages > Create > Connect to Git**
3. Select the repository and branch (usually `main`)
4. Build settings:
   - **Build command:** leave blank
   - **Build output directory:** `.`
5. Save — every `git push` will automatically build & deploy

---

## Environment Variables on Cloudflare Dashboard

When deploying to Cloudflare, **do NOT use a `.env` file**. Instead, configure variables in the Dashboard:

1. Go to **Cloudflare Dashboard > Pages > your-project > Settings > Environment Variables**
2. Add the following variables (for both **Production** and **Preview**):

| Variable        | Example                  | Description                |
|-----------------|--------------------------|----------------------------|
| `RESEND_API_KEY`| `re_xxxxxxxxxxxx`        | Resend email API key       |
| `TO_EMAIL`      | `info@hainam.com.vn`     | Recipient email for contact|
| `FROM_EMAIL`    | `noreply@hainam.com.vn`  | Sender email address       |

3. For secret values, enable **Encrypt** to protect them.

> **Important:** `.env` is for local development only. Cloudflare uses Dashboard variables — do NOT upload `.env` to Git.

---

## Security Guidelines

- **Never commit `.env` or `.dev.vars` to Git.** These are already blocked by `.gitignore`.
- Always check `git status` before committing to ensure no secrets leak.
- Cloudflare secrets must be set on **Dashboard > Pages > Settings > Environment Variables**.

---

## Notes

- The site uses **Tailwind CSS CDN** for styling (no build step required).
- Custom styles are in `assets/css/style.css` as a fallback and for animations.
- All asset paths are **relative** (e.g., `assets/images/logo.png`) for compatibility with Cloudflare Pages.
- The `_headers` file configures HTTP security headers and caching policies for Cloudflare Pages.
- Logo PDF in `assets/images/` is for printing purposes and is not served directly.
