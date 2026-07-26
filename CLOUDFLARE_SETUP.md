# Cloudflare Pages Setup Guide

## Repo: https://github.com/Chronyxlabs/chronyx-website

## Step 1: Connect GitHub to Cloudflare Pages

1. Login ke **Cloudflare Dashboard**: https://dash.cloudflare.com
2. Pilih domain **chronyxlabs.com**
3. Di sidebar, klik **Workers & Pages**
4. Klik **Create Application**
5. Pilih tab **Pages**
6. Klik **Connect to Git**
7. Pilih **GitHub**
8. Authorize **Cloudflare** untuk akses GitHub
9. Pilih org: **Chronyxlabs**
10. Pilih repo: **chronyx-website**

## Step 2: Configure Build Settings

| Setting | Value |
|---------|-------|
| **Production branch** | `main` |
| **Build command** | (leave empty) |
| **Build output directory** | `/` |
| **Root directory** | `/` |

## Step 3: Deploy

1. Klik **Save and Deploy**
2. Tunggu deploy selesai (biasanya 1-2 menit)
3. Cloudflare akan kasih URL: `https://chronyx-website.pages.dev`

## Step 4: Add Custom Domain

1. Di halaman project **chronyx-website**
2. Klik tab **Custom domains**
3. Klik **Set up a custom domain**
4. Masukkan: `chronyxlabs.com`
5. Klik **Continue**
6. Cloudflare akan otomatis setup DNS

## Step 5: SSL/TLS

1. Di halaman project
2. Klik tab **Settings**
3. Pilih **SSL/TLS**
4. Pastikan **Always Use HTTPS** = ON

## Step 6: Verify Deployment

Setelah deploy, test:
- https://chronyxlabs.com
- https://chronyx-website.pages.dev

---

## Notes

- **Auto-deploy:** Setiap push ke `main` branch akan otomatis deploy
- **Preview:** Branch selain `main` akan buat preview URL
- **Build time:** Static site, deploy < 1 menit
- **SSL:** Otomatis dari Cloudflare
