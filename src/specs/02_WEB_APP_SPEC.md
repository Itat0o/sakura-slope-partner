# Phase 2 Specification: Anime Partner Matcher — 25-Question Canon Matching Web App & Mobile UI

## Context & Goal
Build the complete, production-grade **Anime Partner Matcher (`樱花坡道的邂逅 · 动漫伴侣契合度测试`)** web application on top of `public/data/characters.json` and `public/images/characters/*.jpg` created in Phase 1.

### Crucial Constraints (MUST OBEY)
1. **100% Zero External Runtime Dependencies (No VPN Required on Mobile!)**:
   - Do **NOT** load Google Fonts (`fonts.googleapis.com`), Tailwind CDN, unpkg, jsdelivr, FontAwesome CDN, or any external image URL at runtime!
   - All CSS, JavaScript, SVG icons, character images (`images/characters/*.jpg`), and the hero Katou Megumi image (`assets/katou-megumi-hero.jpg`) MUST be served locally from `public/` via relative paths so the app loads fast and reliably on Mainland China 4G/5G/Wi-Fi mobile browsers without VPN!
2. **Hero UI Image = Saved Katou Megumi Cherry Blossom Artwork (`assets/katou-megumi-hero.jpg`)**:
   - Use `assets/katou-megumi-hero.jpg` prominently as the centerpiece visual of the Landing / Welcome UI, paired with a refined **"Sakura Slope Encounter (樱花坡道的邂逅)"** visual design system:
     - Warm cherry-blossom & cream glassmorphism (`#FFF7F9`, `#FFEef2`, `#F48FB1`, `#D85A75`, `#2D222B` deep plum-charcoal readable text, warm gold accents `#E6A96E`).
     - Subtle, lightweight GPU-accelerated floating sakura petals (`transform: translate3d(...)`, pointer-events none, respects `prefers-reduced-motion`).
     - Crisp mobile-first typography stack: `"PingFang SC", "HarmonyOS Sans SC", "MiSans", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif`.
     - Careful `object-fit: cover; object-position: center 22%` framing on `assets/katou-megumi-hero.jpg` and on character portrait cards (`object-position: center 15%`) so faces and eyes are NEVER awkwardly cropped on either 375x812 mobile screens or 1440x900 desktop screens!

---

## Core Functional Requirements

### 1. Start Screen (`首页 · 樱花坡道的邂逅`)
- Prominent Hero Card featuring `assets/katou-megumi-hero.jpg` with soft gradient vignette, poetic subtitle (`“在樱花飘落的坡道上，哪位二次元灵魂正等待与你相遇？”`), live badge showing total character count loaded from `characters.json` (e.g., `收录 152 位高人气动漫角色 · 源自萌娘百科 & Bangumi 设定`), and quick entry button to browse the **全角色图鉴 (`152角色图鉴`)**.
- **Target Partner Gender Preference Selector (`期望匹配的伴侣方向`)**:
  - `女生角色` (Default selected — matches across all ~128 iconic female anime characters)
  - `男生角色` (Matches across all ~24 iconic male anime characters)
  - `不限性别 · 纯看灵魂共鸣` (Matches across all ~152 characters)
- **Quiz Depth Info**: Clearly shows `共 25 道情境心理与相处测试题 · 约 3 分钟完成`, with automatic local progress resume (`继续上次未完成的第 X 题` if `localStorage` has saved progress, plus `重新开始`).

---

### 2. The 25 Immersive Canon-Mapped Questions (`public/data/questions.json` or `public/js/questions.js`)
Design **25 rich, scenario-driven questions** (`题目25道左右` -> exact **25 questions**!), organized into 5 narrative chapters (5 questions per chapter, shown as subtle chapter milestones as the user progresses!):
- **Chapter 1 (Q1–Q5): 初遇与心动频率 (First Encounter & Vibe)**
- **Chapter 2 (Q6–Q10): 日常相处与烟火温度 (Everyday Rhythm & Lifestyle)**
- **Chapter 3 (Q11–Q15): 情绪共鸣与低谷支撑 (Emotional Support & Conflict Style)**
- **Chapter 4 (Q16–Q20): 恋爱张力与灵魂距离 (Romantic Tension & Affection Style)**
- **Chapter 5 (Q21–Q25): 世界观梦想与宿命羁绊 (Worldview, Dreams & Destiny)**

Each question MUST have:
- `id` (1 to 25), `chapter`, `title` (vivid, engaging anime/life scenario question in natural Chinese), and **4 distinct options (`A`, `B`, `C`, `D`)**.
- Every option maps cleanly to:
  1. `dimWeights`: target ideal partner shifts across relevant dimensions of the 10-D vector (`warmth`, `energy`, `directness`, `dominance`, `intellect`, `domestic`, `playfulness`, `devotion`, `mystery`, `passion`), plus `importance` weights so dimensions the user cares strongly about carry higher weight!
  2. `preferTags`: list of `canonTags` boosted by this choice. MUST use the exact 26 `canonTags` already present in `public/data/characters.json`:
     `gap_charm`, `slice_of_life`, `protective`, `devoted`, `passionate`, `battle_partner`, `heavy_fate`, `creative_partner`, `intellectual`, `mysterious`, `playful`, `leader`, `quiet_support`, `introvert`, `gentle_healer`, `genki_sunshine`, `tsundere`, `slow_burn`, `homemaker`, `straightforward`, `independent`, `cool_beauty`, `deadpan_tease`, `shy`, `adventurous`, `low_drama`.
  3. `avoidTags` (optional): tags from the exact 26 `canonTags` above slightly penalized when directly contradictory to user's stated preference.

**Quiz UX Details**:
- Smooth animated progress bar (`01 / 25`), chapter badge, Katou Megumi mini-avatar companion bubble offering subtle, warm commentary at chapter transitions!
- Tapping an option gives tactile visual feedback and smoothly transitions to the next question (with a 220ms transition lock to prevent accidental double-tap skipping on mobile!), plus a `"← 返回上一题"` button to revise any previous answer, and auto-saves answers to `localStorage`.

---

### 3. Canon-Faithful Matching Algorithm (`不脱离角色设定` & Anti-Monopoly Calibration!)
This is critical for acceptance testing (`验收`):
1. **User Ideal Vector Construction**:
   - Compute the user's 10-D target partner vector `U[d]` (`0..10`) and per-dimension salience weight `W[d]` from their 25 answers, along with accumulated `tagScores[tag]`.
2. **Character Compatibility Score**:
   - Filter candidate pool by user's selected gender (`female`, `male`, or `all`).
   - For each candidate character `C`:
     - **Weighted Dimension Distance Score (65% weight)**: Compute weighted root-mean-square similarity across all 10 canon dimensions `dims`, plus cosine direction alignment (centered around 5.0) so distinctive character traits (like high tsundere, high deadpan tease, high intellect, high soothing warmth, or high epic fantasy bond) sharply match users who chose those traits rather than favoring bland middle-of-the-road vectors!
     - **Canon Tag & Moe-Point Resonance Score (35% weight)**: Compute overlap affinity between user's accumulated `tagScores` and `C.canonTags` / `C.moePoints`!
   - **Anti-Monopoly & Reachability Requirement**:
     - Write a verification script `scripts/verify_matching.js` (run with `F:\node.exe`) that simulates:
       a) **2,000 random/diverse synthetic user playthroughs**: Verify that at least **75+ distinct characters** appear as `#1` top match across diverse answer profiles, and NO single character monopolizes more than `6%` of random playthroughs!
       b) **12 Canon Archetype Persona Tests**: Simulate targeted answer profiles for distinct archetypes (e.g., someone wanting a calm deadpan supportive slice-of-life creative partner -> matches 加藤惠/樱岛麻衣 in Top 5; someone wanting a sharp-tongued cool intellectual perfectionist -> 雪之下雪乃/牧濑红莉栖/远坂凛 in Top 5; someone wanting a cheerful energetic ray of sunshine -> 锦木千束/喜多川海梦/伊地知虹夏 in Top 5; someone wanting a gentle devoted fantasy healer/wife -> 希露菲叶特/蕾姆/爱蜜莉雅 in Top 5; someone wanting an ancient calm mage on a quiet journey -> 芙莉莲/薇尔莉特 in Top 5; male preference tests -> 辛美尔/劳埃德/折木奉太郎/五条悟/宫村伊澄 in Top 5).
     - Calibrate question weights / centering normalization until BOTH anti-monopoly diversity AND all 12 canon persona tests pass 100%!

---

### 4. Result Page (`灵魂契合报告`) & Shareable Poster & 152-Character Codex
When the 25th question is answered, play a brief, atmospheric 1.1s "樱花签文解析中..." reveal animation and render a comprehensive, mobile-friendly **Soulmate Report**:
1. **Top #1 Matched Partner Hero Card**:
   - Crisp high-res local character portrait (`C.image`, and for Katou Megumi also allow toggling/viewing her cherry-blossom illustration!), compatibility badge (e.g., `灵魂契合度 94.6%`), character name (`中文名` + `日文名`), source anime badge (`《作品名》`), CV/Birthday/Height metadata pills, and archetype title (`C.archetype`).
   - Character's iconic canon quote (`“...”`).
2. **Explainable Canon Analysis (`为什么是TA · 设定契合解析`)**:
   - **命中萌点与设定标签**: Visual pills showing the exact Moegirlpedia `moePoints` and canon traits matched by the user's answers!
   - **6-Axis Dual Radar Chart (Inline SVG)**: Clean, responsive hexagonal radar chart overlaying **你的理想伴侣画像** (rose pink polygon) vs **角色原著设定画像** (warm gold/indigo polygon) across 6 intuitive composite axes (`温柔治愈`, `元气活力`, `直球坦率`, `智识理性`, `日常烟火`, `戏谑趣味` or `深情羁绊`).
   - **原著角色设定 (`角色档案`)**: The real scraped/cleaned Bangumi & Moegirlpedia character bio (`C.summary`).
   - **恋爱与日常相处预想 (`与TA的相处日常`)**: Grounded in `C.loveStyle` PLUS dynamic personalized sentences generated from the user's top 3 strongest answer tendencies explaining *why* their choices resonate with this character's canon setting!
   - Direct external reference links (optional click-out for curious users) to Bangumi & Moegirlpedia character pages.
3. **Top #2 – #6 High-Compatibility Partners (`其他高契合度灵魂候补`)**:
   - Horizontal / grid cards showing ranks #2 to #6 with portrait, anime title, match %, and key moe tag — **tapping any runner-up card smoothly switches/opens their full detailed compatibility report** so the user can compare!
4. **One-Tap Saveable Share Poster (`生成纪念签文海报`)**:
   - Uses pure HTML5 `<canvas>` (using local images only -> zero CORS taint!) to draw a gorgeous vertical mobile share card (character portrait, anime title, match %, radar mini-bars, quote, matched moe tags, and QR code / site title) that users can preview and long-press / download on mobile phones!
5. **152-Character Full Encyclopedia Modal/View (`152角色全图鉴`)**:
   - Accessible from both the Start Screen and Result Screen!
   - Allows searching by character name, anime work, or moe tag, filtering by gender (`全部` / `女生` / `男生`), and tapping any of the ~152 characters to view their scraped Bangumi/Moegirlpedia profile, 10-D canon radar bars, moe points, and portrait!

---

### 5. Local Production HTTP Server (`server.js`)
Build a zero-dependency Node.js HTTP server (`server.js`, runnable with `F:\node.exe server.js`) that:
- Binds to `0.0.0.0` on `process.env.PORT || 8080`.
- Serves static assets from `public/` with proper MIME types (`.html`, `.css`, `.js`, `.json`, `.jpg`, `.png`, `.webp`, `.svg`, `.ico`), UTF-8 charset for text/json, **Gzip compression** (`zlib.createGzip`) for HTML/CSS/JS/JSON (so `characters.json` and app scripts transfer in `< 50 KB` over mobile 4G!), `Cache-Control` headers, and a `/api/health` JSON endpoint returning `{ ok: true, characterCount, questionCount }`.
