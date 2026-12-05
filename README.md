# Buddy Launch Website (`Mk9743900/buddy-site`)

Static launch website for **Buddy** (macOS), hosted via GitHub Pages at `https://mk9743900.github.io/buddy-site/`.

> **Important:** This repository contains **only** the public marketing website. Buddy’s private macOS app source code and `.dmg` installers must never be committed here (buyers receive the DMG directly from Gumroad after paying).

## Stack & Licenses

- **Static HTML / CSS / Vanilla JS** — zero backend, zero trackers, zero cookies.
- **Lenis** (`vendor/lenis.min.js`) — MIT License (Darkroom Engineering).
- **GSAP + ScrollTrigger** (`vendor/gsap.min.js`, `vendor/ScrollTrigger.min.js`) — Free commercial use under Webflow’s No-Charge Standard License.

## How to Edit Text

- **Home page copy (Hero, Now tab, AI, Features, Mini-Demo, Privacy, Requirements, Pricing, FAQ):** Edit `index.html`.
- **Install guide & permissions:** Edit `install.html`.
- **Release notes:** Edit `changelog.html`.
- **Open-source acknowledgments:** Edit `credits.html`.
- **Legal pages:** Edit `privacy.html`, `terms.html`, and `refund.html` (and remove the pre-launch review banner once reviewed).

## How to Swap Images

All remaining placeholder images live in `assets/` and `assets/placeholders/`. See `assets/ASSET-GUIDE.md` for exact dimensions and what screenshot belongs in each file. Replace the file using the **same filename** (WebP or AVIF recommended).

## How to Update the Gumroad Buy Link

All `Buy for $9` links across `index.html`, `install.html`, `changelog.html`, `credits.html`, `privacy.html`, `terms.html`, and `refund.html` currently point to:

`https://mohdisrahar.gumroad.com/l/buddy-mac`

## Checklist of Remaining Placeholders

- [ ] **System Requirements (`index.html`):** `[MACOS_VERSION_PLACEHOLDER]` and `[RAM_PLACEHOLDER]`.
- [ ] **FAQ (`index.html`):** `TODO-ASK-ME` on *"Does Buddy work on Macs without a notch?"*
- [ ] **Changelog Release Date (`changelog.html`):** `[RELEASE_DATE_PLACEHOLDER]`.
- [ ] **Legal Placeholders (`privacy.html`, `terms.html`, `refund.html`):** `[EFFECTIVE_DATE_PLACEHOLDER]`, `[LEGAL_ENTITY_OR_FOUNDER_NAME]`, `[LEGAL_ENTITY_AND_ADDRESS_PLACEHOLDER]`, `[DEVICE_LIMIT_PLACEHOLDER]`, `[JURISDICTION_PLACEHOLDER]`, and `[REFUND_WINDOW_DAYS_PLACEHOLDER]`.
- [ ] **Visual Assets (`assets/ASSET-GUIDE.md`):** `favicon.svg`, `og-cover.webp`, and the 3 install-guide screenshots in `assets/placeholders/`.
