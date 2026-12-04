# Buddy Launch Website (`Mk9743900/buddy-site`)

Static launch website for **Buddy** (macOS), hosted via GitHub Pages at `https://mk9743900.github.io/buddy-site/`.

> **Important:** This repository contains **only** the public marketing website. Buddy’s private macOS app source code must never be committed here.

## Stack & Licenses

- **Static HTML / CSS / Vanilla JS** — zero backend, zero trackers, zero cookies.
- **Lenis** (`vendor/lenis.min.js`) — MIT License (Darkroom Engineering).
- **GSAP + ScrollTrigger** (`vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`) — Free commercial use under Webflow’s No-Charge Standard License.

## How to Edit Text

- **Home page copy (Hero, Features, Mini-Demo, Privacy, Requirements, Pricing, FAQ):** Edit `index.html`.
- **Install guide & permissions:** Edit `install.html`.
- **Release notes:** Edit `changelog.html`.
- **Open-source acknowledgments:** Edit `credits.html`.
- **Legal pages:** Edit `privacy.html`, `terms.html`, and `refund.html` (and remove the pre-launch review banner once reviewed).

## How to Swap Images & Placeholders

All placeholder images live in `assets/` and `assets/placeholders/`. See `assets/ASSET-GUIDE.md` for exact dimensions and what screenshot belongs in each file. Replace the file using the **same filename** (WebP or AVIF recommended).

## How to Update Download & Buy Links

Search the HTML files for the two placeholder URLs and replace them with your real URLs:

1. **Download DMG link** (currently `https://github.com/Mk9743900/buddy-site/releases/latest/download/Buddy-PLACEHOLDER.dmg`) — appears in `index.html`, `install.html`, `changelog.html`, `credits.html`, `privacy.html`, `terms.html`, and `refund.html`.
2. **Buy / Checkout link** (currently `https://PLACEHOLDER.lemonsqueezy.com/checkout`) — appears in `index.html` (Hero, Pricing, Final CTA).

## Checklist of Placeholders to Fill Before Launch

- [ ] **Download DMG URL**: Upload your `.dmg` to GitHub Releases and replace `Buddy-PLACEHOLDER.dmg` across all HTML files.
- [ ] **Checkout URL**: Replace `https://PLACEHOLDER.lemonsqueezy.com/checkout` in `index.html` with your Lemon Squeezy or Gumroad checkout link.
- [ ] **Pricing**: Replace `[PRICE_PLACEHOLDER]` in `index.html`.
- [ ] **System Requirements**: Replace `[MACOS_VERSION_PLACEHOLDER]` and `[RAM_PLACEHOLDER]` in `index.html`.
- [ ] **Changelog Release Date**: Replace `[RELEASE_DATE_PLACEHOLDER]` in `changelog.html`.
- [ ] **Legal Placeholders**: Review and fill `[EFFECTIVE_DATE_PLACEHOLDER]`, `[PAYMENT_PROCESSOR_PLACEHOLDER]`, `[LEGAL_ENTITY_OR_FOUNDER_NAME]`, `[LEGAL_ENTITY_AND_ADDRESS_PLACEHOLDER]`, `[DEVICE_LIMIT_PLACEHOLDER]`, `[JURISDICTION_PLACEHOLDER]`, and `[REFUND_WINDOW_DAYS_PLACEHOLDER]` in `privacy.html`, `terms.html`, and `refund.html`.
- [ ] **Screenshots & Icon**: Replace the files listed in `assets/ASSET-GUIDE.md` (`favicon.svg`, `og-cover.webp`, and the 4 files in `assets/placeholders/`).
