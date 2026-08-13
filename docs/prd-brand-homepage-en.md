# PRD: Simplify Brand Homepage (Redesign Handoff)

| Field | Value |
|-------|--------|
| Document type | Experience / brand landing PRD (redesign deliverable + eng handoff) |
| Product | Simplify brand homepage |
| Company | Shenzhen Simplify Intelligent Technology Co., Ltd. (brand: Simplify) |
| Version | v2.0 (frozen content + UI as of 2026-08-08) |
| Status | Content and UI largely frozen; for R&D review and student briefings |
| Chinese | https://add-miles.github.io/simplify-brand-site/ |
| English | https://add-miles.github.io/simplify-brand-site/en/ |
| Repo | https://github.com/Add-Miles/simplify-brand-site |
| Legacy site | https://simplify-net.com/ (careers / about / legal still deep-link here) |

---

## 1. Background and goals

### 1.1 Background

- The company already operates an official site at `simplify-net.com` (traditional information architecture).
- We needed a **brand homepage for external storytelling and internal eng alignment**—who we are, what we focus on, and the strategic thesis—not a feature dump.
- This project is a static brand page in its own repo, with CN/EN. Secondary pages (careers, about, legal) temporarily link out to the legacy site.

### 1.2 Problem statement

| Problem | Detail |
|---------|--------|
| Weak positioning | Legacy home mixes company info and product entries without a single thesis |
| Weak narrative | Hard to grasp in one scroll *why Simplify exists* |
| Incomplete story | Team background and the three business lines were uneven |
| Bilingual risk | Word-for-word EN becomes Chinglish; rewrite by intent |

### 1.3 Goals

1. Hero establishes the company thesis: **easier creation ≠ a simpler world; the scarce skill is making complexity simple**.
2. Three businesses in **strategic prose**: Cloud / AI products / Quantitative finance.
3. Product band spotlights **Flash Launch** only (tangible cloud product).
4. Core team + background institutions: black theme, team carousel, logo marquee—structure locked.
5. CN/EN share **structure and motion**; copy is **intent-aligned**, not literal translation.

### 1.4 Non-goals (this version)

- Replacing the full `simplify-net.com` CMS.
- Blog, news feed, auth.
- Team photos / long bios (removed; photos later need a new ticket).
- ATS or CRM on this static page.

---

## 2. Users and scenarios

| Role | Scenario | Success |
|------|----------|---------|
| Partner prospect | “Who is this company?” | Thesis → business → contact |
| Candidate / eng student | Credibility + product signal | Team + Flash Launch + clear next step |
| Internal R&D (primary PRD readers) | Know what changed and how to accept | Per-section acceptance against this doc |

---

## 3. Legacy vs this redesign

### 3.1 Legacy (simplified)

| Dimension | Legacy simplify-net.com | Brand page v2 |
|-----------|-------------------------|---------------|
| Role | Corporate info hub | Single-narrative brand home |
| Hero | Generic vision / classic hero | Three-line thesis + mark + CTA |
| Business | Scattered or mixed with product | Three fixed strategic statements |
| Product | Often blended into company story | Dedicated Flash Launch band |
| Team | Leadership subpages | Carousel + institution marquee |
| Locale | Possible cross-site EN | Same design system: `/` and `/en/` |

### 3.2 What we changed (engineering view)

| Module | What changed | How |
|--------|--------------|-----|
| IA | Hero → Business → Product → Team → Background → Contact → Footer | Single-page anchors + fixed header |
| Hero | Locked three-line thesis; Earth video plane | Three spans + line-break CSS |
| Business | Strategic copy, no execution trivia | See §6; UI = three-column `work-rail` |
| Product | Flash Launch lead compressed for one line | Shorter copy + desktop `nowrap` |
| Team | No bio / quote / initials; black cards; color logos | Swiper + active-card lift |
| Background | Seamless logo marquee; color marks | Duplicated track + CSS animation |
| English | Full meaning rewrite | `en/index.html` shares CSS/JS |
| Header | Full bar → pill glass on scroll | `js/site.js` sets `--scroll` |
| Locks | Team + background structure/motion | See §8 |

---

## 4. Information architecture

```
[Fixed header] Logo | Business Product Team Background Contact | Careers* About* | CTA
                 *external legacy

[Hero]     Thesis ×3 → brand mark → CTAs
[Business] Three strategic lines
[Product]  Flash Launch + 3 points + outbound links
[Team]     Core team carousel
[Background] Institution marquee (same section shell)
[Contact]  Partner email + careers
[Footer]   Brand line + CN/EN switch + nav / company / legal
```

### 4.1 Shared anchor IDs

| ID | CN label | EN label |
|----|----------|----------|
| `#hero` | 首屏 | Hero |
| `#work` | 业务 | Business |
| `#products` | 产品 | Product |
| `#team` | 核心团队 | Core team |
| `#background` | 背景机构 | Background |
| `#contact` | 联系 | Contact |

---

## 5. Functional requirements

### 5.1 Header and navigation

| ID | Requirement | Acceptance |
|----|-------------|------------|
| NAV-01 | Fixed header; transparent/gradient at top → rounded glass pill on scroll | No flicker mid-scroll |
| NAV-02 | In-page nav active state tracks section | IntersectionObserver |
| NAV-03 | Mobile burger open/close; close on link click | Usable on small screens |
| NAV-04 | CTA Partner with us → `#contact` | Lands on contact |
| NAV-05 | Careers / About open legacy paths | No 404 |

### 5.2 Hero

| ID | Requirement | Acceptance |
|----|-------------|------------|
| HERO-01 | Three thesis lines, brand mark, two CTAs | Primary message fits first screen |
| HERO-02 | Earth video background; poster fallback | Still legible on weak network |
| HERO-03 | Desktop L1/L2 prefer single line (no mid-phrase wrap) | ≥900px |
| HERO-04 | Copy table §6.1 is source of truth | Semantic parity, not literal |

### 5.3 Business (three columns)

| ID | Requirement | Acceptance |
|----|-------------|------------|
| WORK-01 | Equal-weight three lines: Cloud / AI / Quant | Fixed order |
| WORK-02 | Strategic only—no feature laundry lists | No demo-level product details |
| WORK-03 | CN title 业务方向; EN **Our businesses** (not “Where we focus”) | EN title is a section noun |

### 5.4 Product — Flash Launch

| ID | Requirement | Acceptance |
|----|-------------|------------|
| PROD-01 | Title + lead + three points | Complete |
| PROD-02 | Lead one line on desktop | No orphan last word |
| PROD-03 | Primary flashlaunch.net; secondary docs | `noopener` |

### 5.5 Core team (structure locked)

| ID | Requirement | Acceptance |
|----|-------------|------------|
| TEAM-01 | Swiper: centered, loop, autoplay ~2.2s | Keeps advancing |
| TEAM-02 | Active card lift `translateY(-60px)` (~-28 mobile) | Clear hierarchy vs neighbors |
| TEAM-03 | Card: color logos (school first) + name + role; no long bio | See §6.4 |
| TEAM-04 | Fixed person order (see §6.4) | No reordering without PRD |
| TEAM-05 | CN/EN same structure + motion | Compare `/` and `/en/` |

### 5.6 Background institutions (structure locked)

| ID | Requirement | Acceptance |
|----|-------------|------------|
| BG-01 | Single-row seamless marquee (duplicated track) | Continuous translate |
| BG-02 | Marquee remains on even with reduced-motion OS preference | Brand strip, not a one-shot FX |
| BG-03 | HKUST, HKU, HKBU, JLU, Baidu, DJI | Color, readable on black |
| BG-04 | DJI uses `dji-white.svg` on dark | Visible white mark |

### 5.7 Contact and footer

| ID | Requirement | Acceptance |
|----|-------------|------------|
| CON-01 | Partner mail milessimplify@gmail.com | mailto works |
| CON-02 | Careers: legacy jobs + career@simplify-net.com | Two paths |
| FOOT-01 | Locale switch `./` ↔ `./en/` | Not legacy / English dead-end |
| FOOT-02 | Footer brand line matches hero L3 | §6.1 |

### 5.8 CN/EN policy

| ID | Requirement | Acceptance |
|----|-------------|------------|
| I18N-01 | EN rewritten from CN *intent* | No Chinglish section titles |
| I18N-02 | On CN copy change, **evaluate** EN—update only if meaning shifts | Doc + pages match |
| I18N-03 | Motion and IA identical across locales | Shared `site.js` / `site.css` |

---

## 6. Copy freeze tables

### 6.1 Hero thesis

| Line | Chinese | English (intent-aligned) |
|------|---------|--------------------------|
| L1 | AI 正在让创造变得容易，但世界不会因此变得简单。 | AI makes creation easier—but it does not make the world simpler. |
| L2 | 让复杂变简单，是未来最稀缺的能力。 | Making complexity simple is becoming rare. |
| L3 | Simplify 为变简单而建。 | Simplify is built to make complexity simple. |

- Evolved from “built for that / 为此而建” and “为简单而建” → final **为变简单而建** (“变成简单”, not a static “simple”).
- CTA CN: 商务合作 / 了解业务  
- CTA EN: Partner with us / Our business  

### 6.2 Business

| Slot | Chinese | English |
|------|---------|---------|
| Eyebrow | 业务 | Business |
| Title | 业务方向 | Our businesses |
| 01 H | 云计算 | Cloud infrastructure |
| 01 P | 面向开发与发布，建设可直接使用的云基础设施能力：缩短从代码到线上服务的路径，降低运维负担。 | Cloud capability built for shipping software: a shorter path from code to a live service, with less operational overhead. |
| 02 H | AI 应用 | AI products |
| 02 P | 面向真实业务场景，开发可落地的 AI 应用：优先服务明确需求，形成可持续使用的产品能力。 | AI applications for real operating environments—starting from concrete needs, and building product capability that holds up in use. |
| 03 H | 量化金融 | Quantitative finance |
| 03 P | 面向投资研究与资产配置，以 AI 辅助决策：把复杂市场信息组织成可判断、可执行的依据。 | AI-assisted decision support for research and portfolio work—turning noisy markets into judgments that can be acted on. |

**Writing rules:** audience → what we build → outcome; keep strategic; cloud tone oriented toward ship path / less ops (Vercel-class narrative), not hardware catalogues.

### 6.3 Product Flash Launch

| Slot | Chinese | English |
|------|---------|---------|
| Eyebrow | 产品 | Product |
| Title | Flash Launch | Flash Launch |
| Lead | 把网站与应用更快推上线：上传项目或连接仓库，检查后部署，拿到访问地址。 | Ship sites and apps faster—upload or connect a repo, check, deploy, and get a live URL. |
| P1 | 静态网站上线… | Static site deploy… |
| P2 | 上线前检查… | Pre-launch checks… |
| P3 | 可访问地址… | A live address… |
| Buttons | 访问 Flash Launch / 查看文档 | Open Flash Launch / Documentation |

(Full paragraph copy for points: see CN PRD §6.3 or live `index.html` / `en/index.html`.)

### 6.4 Core team (order locked)

| # | Name | Role CN | Role EN | Logos (school first) |
|---|------|---------|---------|----------------------|
| 1 | 陈奕玮 | 创始人兼 CEO · Jimmy Chen | Founder & CEO · Jimmy Chen | HKBU |
| 2 | 唐宇 | 联合创始人兼 CTO · Yu Tang | Co-founder & CTO · Yu Tang | HKU → DJI |
| 3 | 王鼎文 | 联合创始人兼 CPO · Dingwen Wang | Co-founder & CPO · Dingwen Wang | HKUST → Baidu |
| 4 | 郭同顺 | 美股多空股票基金经理 · Tongshun Guo | US long/short equity PM · Tongshun Guo | HKBU |
| 5 | 廖俊承 | 商务发展与商业合作 · Juncheng Liao | Business development & partnerships · Juncheng Liao | HKBU |
| 6 | 徐彼岸 | 创始工程师 · Xu Bian | Founding engineer · Xu Bian | HKBU |
| 7 | 郑宇琛 | 法务与运营 · Yuchen Zheng | Legal & operations · Yuchen Zheng | JLU → HKUST |

- Titles: 核心团队 / Core team  
- CTA: leadership page on simplify-net.com  

### 6.5 Background strip

| CN | EN |
|----|-----|
| 背景机构 | Background |

Assets: `assets/logos/` — hkust-word, hku, hkbu, jlu, baidu, dji-white.

### 6.6 Contact & footer

| Slot | CN | EN |
|------|----|----|
| H2 | 与我们合作，或加入我们 | Work with us—or join us |
| Partner | 商务合作 | Business |
| Careers | 查看职位 / 投递邮件 | Open roles / Email us |
| Brand line | Simplify 为变简单而建。 | Simplify is built to make complexity simple. |
| Entity | 深圳简界智元科技有限公司 · 深圳 | Shenzhen Simplify Intelligent Technology Co., Ltd. · Shenzhen |

---

## 7. UI / design specs

### 7.1 Visual system

| Item | Spec |
|------|------|
| Theme | Near-black `#060708`, light type |
| Type | Outfit (UI); Noto Serif SC (thesis / display) |
| CTA | Cream `#f4f1ea` solid; ghost outline |
| Avoid | Purple AI gradients, warm brochure cream, hero “card farms” |
| Tone | Research / premium tech institution |

### 7.2 Layout principles

1. One first-viewport composition: thesis + brand + CTA + full-bleed video.  
2. One job per section.  
3. Team cards are carousel interaction shells—not marketing bio cards.  
4. Institution logos stay full-color on black; DJI white mark.

### 7.3 Motion (shared)

| Effect | Behavior |
|--------|----------|
| Header morph | Scroll-driven pill + glass |
| Reveal | `[data-reveal].is-in` |
| Team Swiper | Loop, center, autoplay ~2.2s, active lift 60px |
| Marquee | `marquee-ltr` ~28–40s; pause on hover |
| Anchors | `scroll-padding-top: var(--nav)` under fixed header |

### 7.4 Responsive

| Breakpoint | Behavior |
|------------|----------|
| &lt;820 | Burger nav |
| &lt;900 | Thesis may wrap (desktop nowrap) |
| &lt;980 | Business / product stack |
| &lt;768 | Reduced team lift; smaller marque logos |

### 7.5 Key files

| Path | Role |
|------|------|
| `index.html` | Chinese |
| `en/index.html` | English (`../` assets) |
| `css/site.css` | Styles |
| `js/site.js` | Header, nav active, reveal, team Swiper |
| `vendor/swiper/*` | Carousel |
| `assets/*` | Logos, video, favicon |

---

## 8. Locks and change boundary

| Area | Locked | Allowed |
|------|--------|---------|
| Hero three-line structure | Layout | Copy only with explicit request |
| Core team | Order, logos, lift, no photo/bio | Regressions; photos = new PRD |
| Background | Set of orgs + marquee | Regressions; new logos must read on black |
| CN/EN structure | IA + motion | Language of labels; intent parity |

**“Sync” definition:** CN change → decide whether EN needs **intent** rewrite. Motion/DOM must truly match.

---

## 9. Engineering constraints

| ID | Requirement |
|----|-------------|
| TECH-01 | Static; GitHub Pages capable |
| TECH-02 | No mandatory build; local Python HTTP server OK |
| TECH-03 | Cache-bust with `?v=` on CSS/JS |
| TECH-04 | Muted looping video; mobile bandwidth considered |
| TECH-05 | Outbound links: `noopener noreferrer` |
| TECH-06 | Do not commit local junk folders |

---

## 10. Acceptance checklist (R&D)

- [ ] CN and EN homes load; language switch works  
- [ ] Hero = §6.1  
- [ ] Business = §6.2  
- [ ] Product = §6.3; desktop lead single line  
- [ ] Team order + logos = §6.4; autoplay + lift OK  
- [ ] Background marquee moves  
- [ ] Header morph + nav active OK  
- [ ] Flash Launch + docs links OK  
- [ ] Contact email + careers OK  
- [ ] Mobile nav and stacked business readable  

---

## 11. Risks and follow-ups

| Item | Note |
|------|------|
| Legacy visual drift | Careers/about/legal still external |
| Legal English entity name | Confirm with counsel |
| Team photos | Not in v2 |
| Future products | New section; do not overcrow business freeze |
| Production domain | Pages is demo until DNS cutover |

---

## 12. Revision history

| Date | Ver | Notes |
|------|-----|-------|
| 2026-08 | v1.x | Early brand iterations (vision lines, earth hero, etc.) |
| 2026-08-08 | v2.0 | Thesis freeze; strategic business; black team + marquee; EN site; product lead fix; **为变简单而建** |

---

*Hand off for R&D understanding of redesign scope. Source of truth: `main` repo + GitHub Pages demo.*
