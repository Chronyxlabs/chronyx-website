# Chronyx Landing Page — Claude Cowork Handoff

## 📋 Project Overview
- **Company:** Chronyx Labs (chronyxlabs.com)
- **Tagline:** "AI for Everyone"
- **Type:** Static landing page — single `index.html` + `style.css`
- **Deploy:** Cloudflare Pages (free tier)
- **Domain:** chronyxlabs.com

---

## 🎨 Brand Identity

| Element | Value |
|---------|-------|
| Primary Background | `rgb(12,13,14)` — NOT pure #000 |
| Text | `rgb(247,248,248)` — NOT pure #fff |
| Accent Color | Muted teal `#4fd1dd` — ONE accent, used sparingly |
| Muted Text | `#8892a0` |
| Surface/Card | `#12131a` |
| Border | `#1e2030` |
| Gradient (logo) | `#7A5CFF` → `#55DFFF` |

### Fonts
- **Inter** — body text, weights 400-500
- **Space Grotesk** — headings (preferred)
- **IBM Plex Mono** — labels, codes

### Logo
- Assets in `assets/` folder (PNG format)
- `chronyx_symbol_transparent_from_figma.png` — icon only
- `chronyx_labs_logo_lockup_wide.png` — full lockup
- `chronyx-gradient-geometric-header_2560x164.png` — header gradient
- `chronyx-gradient-geometric-logo_rect_1536x512.png` — logo gradient

---

## 📄 Page Sections

### 1. Navigation
- Logo (icon + "CHRONYX" text) left
- Links: Features, Solutions, About, Contact
- Sticky on scroll

### 2. Hero
- **Asymmetric layout** — text LEFT, visual RIGHT
- Headline: "AI for Everyone" (max 2 lines)
- Subtext: max 20 words
- CTA visible without scroll
- Max 4 text elements in hero

### 3. Services (Fig. 01–05)
1. **AI Agentic Workflows** — Autonomous agents that carry tasks from intake to resolution
2. **ERP & Healthcare Systems** — Hospital management (SIMRS) and lab information systems
3. **BI & Data Products** — Dashboards built around questions your team actually asks
4. **Microsoft Platform Solutions** — Power Platform, SharePoint, Azure — implemented properly
5. **Intelligent Automation** — n8n, Power Automate, custom scripts that remove manual steps

### 4. About
- Asymmetric layout (visual LEFT, text RIGHT)
- Real company description

### 5. Contact
- Info LEFT, form RIGHT
- Fields: Name, Email, Message

### 6. Footer
- Navigation links, email, copyright

---

## 🛡️ ANTI-SLOP RULES (Mandatory)

### ❌ FORBIDDEN — Design
- NO pure black (#000) or pure white (#fff)
- NO bright neon cyan/purple/pink gradients as primary design
- NO glassmorphism on every element
- NO floating 3D shapes (cubes, spheres, toruses)
- NO particle effects or mesh gradient backgrounds
- NO hover glow effects on every card
- NO center-aligned everything — use asymmetric layouts
- NO three-equal-card feature rows
- NO section-numbering eyebrows (01/02/03) — max 1 per 3 sections
- NO scroll cues ("Scroll", "↓ scroll")
- NO decorative status dots
- NO em-dashes (—) ANYWHERE in copy
- NO duplicate CTA intent on a page
- NO decorative SVG illustrations
- NO `window.addEventListener('scroll')` in JS

### ❌ FORBIDDEN — Copy
- NO buzzwords: "revolutionary", "transformative", "supercharge", "empower", "leverage", "synergistic", "paradigm shift", "cutting-edge", "seamless"
- NO generic CTAs: "Get Started Today", "Learn More", "Sign Up Now"
- NO meta-commentary: "In this section, we'll explore..."
- NO hedging: "may or may not", "could potentially"
- NO marketing fluff: "Unlock your potential", "Take control"
- Use commas or periods instead of em-dashes

### ❌ FORBIDDEN — Typography
- NO font weight 700+ for headlines — use 400-500
- NO normal/positive letter-spacing on large text — use -2px to -4px
- NO Inter as the only font (acceptable but not preferred)

### ✅ REQUIRED — Design Principles
- Content-first design (content determines design, not templates)
- ONE bold design decision per site
- Generous, consistent section spacing
- Asymmetric or editorial layouts
- Muted, specific accent colors
- Near-black backgrounds with warm undertones
- Near-white text, not pure white
- At least 4 different layout families across 8 sections
- Max 2 consecutive image+text-split sections (zigzag alternation cap)

### ✅ REQUIRED — Hero Discipline
- Max 2-line headline
- Max 20-word subtext
- CTA visible without scroll
- Max 4 text elements in hero
- Top padding max pt-24
- Logo wall UNDER hero not inside it

### ✅ REQUIRED — Eyebrow Restraint
- Max 1 eyebrow per 3 sections (the #1 violated rule in production)

---

## 🎨 Reference Websites Analyzed

1. **Scale.com** — Top reference. Clean, authoritative AI company landing page. Strong typographic hierarchy, muted color palette, content-first approach. Great balance of technical credibility and accessibility.
2. **Linear.app** — Ultra-minimal dark-mode, precise, purple accent. Weight 510 (deliberately between medium/semibold), numbered figure labels (FIG 0.2, 0.3), floating product panels.
3. **Stripe.com** — Signature purple gradients, weight-300 elegance. Light theme variant, custom sohne-var font, holographic gradient dividers.
4. **Resend.com** — Minimal dark theme, monospace accents. Three-font system (serif + geometric sans).
5. **Raycast.com** — Sleek dark chrome, vibrant gradient accents. Keyboard-first design philosophy.
6. **Vercel.com** — Black and white precision, Geist font system.
7. **Anthropic.com** — Restrained, content-first design. Warm terracotta accent, clean editorial layout.

### Key Patterns from Research
- **Scale.com**: Authoritative yet approachable, strong use of whitespace, muted tech palette
- **Linear**: tight letter-spacing (-0.8px to -3.84px), near-black bg `rgb(8,9,10)`, pill buttons `border-radius: 9999px`
- **Stripe**: uses `weight 300` for headlines, animated color-shifting hero
- **Resend**: three-font system (serif + geometric sans)
- All: interactive demos > static screenshots, custom assets over generic icons

---

## 📐 Technical Specs

| Spec | Value |
|------|-------|
| Tech | Pure HTML5 + CSS3 + Vanilla JS |
| Fonts | Google Fonts (Inter, Space Grotesk, IBM Plex Mono) |
| CSS | Custom properties, grid, flexbox |
| JS | IntersectionObserver for scroll animations (NO scroll listener) |
| Favicon | `assets/chronyx_icon_final.png` |
| Responsive | Mobile-first |
| Performance | No external dependencies except Google Fonts |
| Animation | `prefers-reduced-motion` support required |

---

## 🔍 Pre-Flight Checklist

Before shipping, verify:
- [ ] Zero em-dashes in all copy
- [ ] No pure #000 or #fff anywhere
- [ ] Hero discipline (2-line max headline)
- [ ] Eyebrow count ≤ 1 per 3 sections
- [ ] No section-layout-repetition
- [ ] All images are real (no div-based fakes)
- [ ] Copy self-audit passed (no AI slop phrases)
- [ ] Motion motivated (each animation justified in one sentence)
- [ ] Reduced motion media query present
- [ ] Dark mode working
- [ ] WCAG AA contrast ratios
- [ ] No duplicate CTA intents
- [ ] CTA buttons: text fits on one line at desktop
- [ ] No decorative SVG illustrations
- [ ] Slop score: 0/100

---

## 📁 File Structure

```
chronyx-website/
├── index.html          (main page)
├── style.css           (separate stylesheet)
├── assets/
│   ├── chronyx_labs_logo_lockup_wide.png
│   ├── chronyx_symbol_transparent_from_figma.png
│   ├── chronyx-gradient-geometric-header_2560x164.png
│   ├── chronyx-gradient-geometric-logo_rect_1536x512.png
│   └── chronyx_icon_final.png
├── CLAUDE.md           (project context for Claude)
└── .claude/
    └── skills/
        ├── anti-slop/      (anti-slop detection framework)
        └── taste-skill.md  (design engineering anti-slop)
```

---

## 🎯 Current Status
- Landing page built and refined with anti-slop rules
- Final slop score: 0/100
- **Pending:** Visual polish, responsive testing, deployment to Cloudflare Pages
- Domain chronyxlabs.com DNS already configured for Cloudflare Pages
