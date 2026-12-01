# Chronyx Labs Landing Page

## Project Overview
Build a modern, responsive landing page for **Chronyx Labs** (chronyxlabs.com).
Static HTML/CSS/JS site — no frameworks, no build tools. Deploy to Cloudflare Pages.

## Brand Identity
- **Company:** Chronyx Labs
- **Domain:** chronyxlabs.com
- **Style:** Minimalis, futuristic, high-tech, premium
- **Logo symbol:** Teardrop/infinity cyan gradient shape
- **Source of truth:** `CHRONYX_BRAND_GUIDELINES.md` (colour §12, type §14). It wins over anything below. (Yona, 2026-12-01, CHR-8: "design different with Chronyx Labs brand")
- **Colors (brand palette):**
  - Background: Chronyx Obsidian #090B10. Panels: Deep Space Navy #11182A
  - Text: Chronyx White #F7F9FC. Secondary text and lines: Orbital Silver #B8C2D1
  - Quantum Violet #7A5CFF: brand energy only (logo, stage glow, active and open states)
  - Temporal Cyan #55DFFF: analyst review / human decision only
  - Alert Amber #F4B860: the discrepancy the agent finds only
  - Gradient #7A5CFF to #55DFFF: limited use (open practice column line)
- **Typography:** Space Grotesk 500 for headings and key numbers, Inter 400-500 for body, IBM Plex Mono for data labels. Letter-spacing -2px to -4px on large text

## Tagline
**Primary:** "AI for Everyone"
**Alternatives:** "Technology that Serves", "Making AI Work for People"

## Services
1. AI Agentic Workflows — Autonomous agents that carry tasks from intake to resolution
2. ERP & Healthcare Systems — Hospital management (SIMRS) and lab information systems
3. BI & Data Products — Dashboards built around questions your team actually asks
4. Microsoft Platform Solutions — Power Platform, SharePoint, Azure — implemented properly
5. Intelligent Automation — n8n, Power Automate, custom scripts that remove manual steps

## Page Sections
1. Hero — Asymmetric (text left, visual right), max 2-line headline
2. Services — Numbered list (Fig. 01), NOT cards with glowing icons
3. About — Asymmetric (visual left, text right), real company description
4. Contact — Info left, form right

## Design Direction (decided by Yona, 2026-12-01, CHR-8)
The homepage follows Yona's uploaded references (robot/evolute page, DNA video, purple column video).
**A reference Yona uploads wins over the generic rules below.** Specifically allowed now:
- Brand colours with fixed meanings: violet = brand energy, amber = discrepancy, cyan = analyst review. Nothing else gets colour.
- The Chronyx logo as a solid Möbius band drawn in WebGL (home hero scroll scene, case page hero), and the violet glow under the work panel.
- Oversized thin headline with the second line dimmed and right-aligned; tag pills above it.
- Interaction animation: logo that sways and leans toward the pointer, scroll camera that visits one lit seam per
  investigation step (violet records, amber variance, cyan analyst), investigation replay with linked citations,
  pointer-following glow, hover/tap practice columns.
  Every animation must have a one-line reason in `script.js` and respect `prefers-reduced-motion`.
- Hero supporting copy: Yona's 33-word version is approved (overrides the 20-word cap).
- Shared `style.css` + `script.js` across pages (overrides "single HTML file") so the case pages match.
Still forbidden: made-up numbers or client logos, particle fields, neon gradients as background, fake features.

## Design Requirements
- **Dark theme** — Chronyx Obsidian #090B10 background, NEVER pure #000
- **Responsive** — mobile-first
- **Smooth scroll** — between sections
- **Asymmetric layouts** — alternating left/right, NOT everything centered
- **Brand colours, fixed meanings**: violet for brand energy, amber for the discrepancy, cyan for analyst review, nowhere else
- **Tight letter-spacing** — -2px to -4px on large headlines
- **Light font weights** — 400-500 for headlines, NOT 700-900
- **Generous spacing** — each section breathes
- **SVG icons** — inline, no external libraries
- **Shared `style.css` and `script.js`**, one HTML file per page
- **Performance** — no external dependencies except Google Fonts

## File Structure
```
chronyx-website/
├── index.html
├── assets/
│   ├── chronyx_labs_logo_lockup_wide.png
│   ├── chronyx_symbol_transparent_from_figma.png
│   ├── chronyx-gradient-geometric-header_2560x164.png
│   └── chronyx-gradient-geometric-logo_rect_1536x512.png
├── CLAUDE.md
└── .claude/skills/
    ├── anti-slop/        (rand/cc-polymath anti-slop skill)
    └── taste-skill.md    (Leonxlnx/taste-skill anti-slop)
```

## Tech Stack
- Pure HTML5, CSS3 (custom properties, grid, flexbox)
- Vanilla JavaScript (IntersectionObserver for scroll animations)
- Google Fonts (Inter)
- No build step — deploy directly to Cloudflare Pages

## Deployment Target
- **Cloudflare Pages** (free tier)
- Custom domain: chronyxlabs.com
- Git-based deployment

---

## ANTI-SLOP RULES (Mandatory — from anti-slop + taste-skill)

### FORBIDDEN — Design Patterns
- NO pure black (#000) or pure white (#fff) backgrounds/text
- NO bright neon cyan/purple/pink gradients as primary design
- NO glassmorphism on every element
- NO floating 3D shapes (cubes, spheres, toruses); the Möbius logo is the one approved 3D visual
- NO particle effects or mesh gradient backgrounds (the single violet glow under the work panel is approved)
- NO hover glow effects on every card
- NO center-aligned everything — use asymmetric layouts
- NO three-equal-card feature rows
- NO section-numbering eyebrows (01 / 02 / 03 format) — max 1 per 3 sections
- NO scroll cues ("Scroll", "↓ scroll")
- NO decorative status dots
- NO em-dashes (—) ANYWHERE in copy — use commas or periods instead
- NO duplicate CTA intent on a page

### FORBIDDEN — Copy Patterns
- NO buzzwords: "revolutionary", "transformative", "supercharge", "empower", "leverage", "synergistic", "paradigm shift", "cutting-edge", "seamless"
- NO generic CTAs: "Get Started Today", "Learn More", "Sign Up Now"
- NO meta-commentary: "In this section, we'll explore...", "Let's break this down..."
- NO hedging: "may or may not", "could potentially", "it's important to note"
- NO marketing fluff: "Unlock your potential", "Take control", "Join thousands"

### FORBIDDEN — Typography
- NO font weight 700+ for headlines — use 400-500
- NO normal or positive letter-spacing on large text — use -2px to -4px
- NO Inter as the only font (acceptable but not preferred)

### REQUIRED — Design Principles
- Content-first: Let content determine design, not templates
- ONE bold design decision per site
- Generous, consistent section spacing
- Authentic product demos over polished mockups
- Asymmetric or editorial layouts
- Muted, specific accent colors with a fixed meaning each
- Obsidian and Deep Space Navy backgrounds from the brand guide
- Near-white text, not pure white

### REQUIRED — Hero Discipline
- Max 2-line headline
- Max 20-word subtext (exception: Yona's approved 33-word hero copy)
- CTA visible without scroll
- Max 4 text elements in hero
- Top padding max pt-24
- Logo wall UNDER hero not inside it

### REQUIRED — Eyebrow Restraint
- Max 1 eyebrow per 3 sections
- This is the #1 violated rule in production

### REQUIRED — Layout Variety
- At least 4 different layout families across 8 sections
- Max 2 consecutive image+text-split sections (zigzag alternation cap)
- No "left big headline + right small paragraph" as default

### REQUIRED — Pre-Flight Check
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
- [ ] No `window.addEventListener('scroll')` in JS
