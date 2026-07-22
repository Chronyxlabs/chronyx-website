# Chronyx Labs Landing Page

## Project Overview
Build a modern, responsive landing page for **Chronyx Labs** (chronyxlabs.com).
Static HTML/CSS/JS site — no frameworks, no build tools. Deploy to Cloudflare Pages.

## Brand Identity
- **Company:** Chronyx Labs
- **Domain:** chronyxlabs.com
- **Style:** Minimalis, futuristic, high-tech, premium
- **Logo symbol:** Teardrop/infinity cyan gradient shape
- **Colors:**
  - Primary background: #0a0a0f (dark navy-black)
  - Accent: #00d4ff → #0066ff (cyan-to-blue gradient)
  - Text: #ffffff (white)
  - Muted text: #8892a0
  - Surface/card: #12131a
  - Border: #1e2030
- **Typography:** Inter (Google Fonts), weights 300-800
- **Logo assets in `assets/` folder — use them in the design**

## Tagline
**Primary:** "AI for Everyone"
**Alternatives (pick best or combine):**
- "Technology that Serves"
- "Empowering Communities with AI"
- "Making AI Work for People"
- "AI Solutions, Human Impact"

## Services (5 cards)
1. **AI Agentic Workflows** — Autonomous AI agents that streamline business processes end-to-end
2. **ERP & Healthcare Systems** — Enterprise solutions including Hospital Management (SIMRS) and LIS
3. **BI & Data Products** — Business intelligence dashboards and data-driven decision tools
4. **Microsoft Platform Solutions** — Power Platform, SharePoint, Azure consulting and implementation
5. **Intelligent Automation** — n8n, Power Automate, and custom workflow automation

## Page Sections
1. **Hero** — Full-screen dark gradient background with animated geometric pattern. Logo + "AI for Everyone" tagline + CTA button ("Get Started" or "Let's Talk")
2. **Services** — 5 service cards with icons (use SVG inline icons), hover effects with cyan glow
3. **About** — Brief vision: "Chronyx Labs builds AI-powered solutions that make technology accessible and useful for everyone — from startups to enterprises, from Jakarta to the world."
4. **Contact** — Email: yona@chronyxlabs.com, Website: chronyxlabs.com, simple contact form or CTA link

## Design Requirements
- **Dark theme** — matching the Chronyx brand (dark backgrounds, cyan accents)
- **Responsive** — mobile-first, works on all screen sizes
- **Smooth scroll** — between sections
- **Subtle animations** — fade-in on scroll, hover effects on cards, gradient animation on hero
- **Modern glassmorphism** — cards with backdrop-blur and subtle borders
- **SVG icons** — inline, no external icon libraries
- **Single HTML file** with inline CSS and JS (keep it simple for Cloudflare Pages)
- **Performance** — no external dependencies except Google Fonts

## File Structure
```
chronyx-website/
├── index.html          # Main landing page (single file with inline CSS/JS)
├── assets/
│   ├── chronyx_labs_logo_lockup_wide.png
│   ├── chronyx_symbol_transparent_from_figma.png
│   ├── chronyx-gradient-geometric-header_2560x164.png
│   └── chronyx-gradient-geometric-logo_rect_1536x512.png
├── CLAUDE.md           # This file
└── README.md           # Project documentation
```

## Tech Stack
- Pure HTML5, CSS3 (custom properties, grid, flexbox, animations)
- Vanilla JavaScript (IntersectionObserver for scroll animations)
- Google Fonts (Inter)
- No build step — deploy index.html directly to Cloudflare Pages

## Deployment Target
- **Cloudflare Pages** (free tier)
- Custom domain: chronyxlabs.com
- Git-based deployment (push to GitHub → auto-deploy)
