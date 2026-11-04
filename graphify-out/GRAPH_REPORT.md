# Graph Report - sebat  (2026-11-04)

## Corpus Check
- Corpus is ~16,072 words - fits in a single context window. You may not need a graph.

## Summary
- 423 nodes · 1431 edges · 15 communities (14 shown, 1 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 111 edges (avg confidence: 0.89)
- Token cost: 554,738 input · 0 output

## Community Hubs (Navigation)
- İçerik ve Metinler
- Ürün Özellikleri ve Prototip
- Uygulama Kabuğu ve Ekranlar
- Hesap ve Bulut Eşitleme
- Namaz Figürü, Oynatıcı ve Ses
- Yol Haritası ve Altyapı
- Geliştirme Bağımlılıkları
- Namaz Vakti Hesabı
- Uygulama İkonu
- Araçlar: Kıble, Zikir, Kaza
- Uçtan Uca Hesap Testi
- npm Komutları
- Güvenlik Kuralı Testleri
- Çalışma Bağımlılıkları

## God Nodes (most connected - your core abstractions)
1. `Sebat v10 Single-file Prototype` - 65 edges
2. `renderToday()` - 50 edges
3. `save()` - 35 edges
4. `today()` - 31 edges
5. `render()` - 27 edges
6. `toast()` - 27 edges
7. `renderProfile()` - 22 edges
8. `mountPlayer()` - 22 edges
9. `openLesson()` - 19 edges
10. `vIcon()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `solve() joint solver` --semantically_similar_to--> `solve()`  [INFERRED] [semantically similar]
  sebat-v10.html → src/lib/figure.js
- `figSVG()` --semantically_similar_to--> `figSVG()`  [INFERRED] [semantically similar]
  sebat-v10.html → src/lib/figure.js
- `stepsFor()` --semantically_similar_to--> `stepsFor()`  [INFERRED] [semantically similar]
  sebat-v10.html → src/lib/figure.js
- `buildKeys()` --semantically_similar_to--> `buildKeys()`  [INFERRED] [semantically similar]
  sebat-v10.html → src/lib/figure.js
- `renderLanding()` --semantically_similar_to--> `renderLanding()`  [INFERRED] [semantically similar]
  sebat-v10.html → src/screens/landing.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Local Prayer Time Calculation Pipeline** — sebat_v10_julian, sebat_v10_sunpos, sebat_v10_prayertimes, sebat_v10_timesfor, sebat_v10_win, sebat_v10_kazalist [EXTRACTED 1.00]
- **Prayer Motion Figure Player** — sebat_v10_poses, sebat_v10_solve, sebat_v10_figsvg, sebat_v10_draw, sebat_v10_buildkeys, sebat_v10_stepsfor, sebat_v10_mountplayer [EXTRACTED 1.00]
- **Prototype to Sellable PWA Roadmap** — claude_code_brief_step1_project_structure, claude_code_brief_step2_pwa, claude_code_brief_step3_account_data, claude_code_brief_step4_payment, readme_pwa, readme_firebase_account [INFERRED 0.85]

## Communities (15 total, 1 thin omitted)

### Community 0 - "İçerik ve Metinler"
Cohesion: 0.11
Nodes (69): ANCHORS, BARRIERS, LEARN, MILES, MISS, MISSFIX, MORE, PHASE4 (+61 more)

### Community 1 - "Ürün Özellikleri ve Prototip"
Cohesion: 0.06
Nodes (74): Coaching (miss reasons, if-then plans, milestones), Habit Path (5 prayers + Kıldım), Learning Path (14 lessons), Onboarding Diagnosis, Personalized Plan Screen (4-phase 66-day path), Sebat 66-Day Prayer Coach, Special Day Mode (women), Step 1: Project Structure (Vite modules + tests) (+66 more)

### Community 2 - "Uygulama Kabuğu ve Ekranlar"
Cohesion: 0.10
Nodes (40): Index Page Shell (main#app), cloudEnabled, session, signedIn(), detectEnv(), render(), renderLanding(), account() (+32 more)

### Community 3 - "Hesap ve Bulut Eşitleme"
Cohesion: 0.10
Nodes (36): app, attach(), auth, cleanUrl(), completeLink(), db, ERR, logout() (+28 more)

### Community 4 - "Namaz Figürü, Oynatıcı ve Ses"
Cohesion: 0.14
Nodes (29): AUDIO, TES, buildKeys(), ease(), figSVG(), HOLD, lerp(), LOW (+21 more)

### Community 5 - "Yol Haritası ve Altyapı"
Cohesion: 0.10
Nodes (18): Step 10: Deploy (Vercel/Netlify, HTTPS), Step 2: PWA (manifest, SW, add to home screen), Step 3: Firebase Auth + Firestore, Step 4: Shopify Payment via Webhook, Step 5: Diyanet Prayer Times Service, Step 6: FCM Notifications, Step 7: Remove Demo Tools (admin only), Step 8: Legal Pages (KVKK etc.) (+10 more)

### Community 6 - "Geliştirme Bağımlılıkları"
Cohesion: 0.13
Nodes (19): devDependencies, eslint@^9.39.5, @firebase/rules-unit-testing@^4.0.1, firebase-tools@^14.27.0, globals@^15.15.0, jsdom@^25.0.1, @resvg/resvg-js@^2.6.2, vite-plugin-pwa@^1.3.0 (+11 more)

### Community 7 - "Namaz Vakti Hesabı"
Cohesion: 0.22
Nodes (17): julian(), prayerTimes(), sunPos(), tzNow(), addDays(), deg(), diff(), fmtCount() (+9 more)

### Community 8 - "Uygulama İkonu"
Cohesion: 0.17
Nodes (15): Apple Touch Icon (iOS home-screen icon), favicon-32.png (32px browser favicon), icon.svg (rounded app icon / favicon), icon-192.png (PWA icon 192px), icon-512.png (PWA icon 512px), Coral Accent Dot (Star), Indigo Gradient Rounded Background, Crescent (Hilal) Motif (+7 more)

### Community 9 - "Araçlar: Kıble, Zikir, Kaza"
Cohesion: 0.28
Nodes (12): dirName(), KAABA, qiblaBearing(), angDiff(), openDua(), openKaza(), openQibla(), openZikr() (+4 more)

### Community 10 - "Uçtan Uca Hesap Testi"
Cohesion: 0.15
Nodes (3): vite@^6.4.5, vite, {chromium,devices}

### Community 11 - "npm Komutları"
Cohesion: 0.20
Nodes (10): scripts, build, dev, emulators, lint, preview, test, test:e2e (+2 more)

### Community 12 - "Güvenlik Kuralı Testleri"
Cohesion: 0.22
Nodes (3): vitest@^3.2.7, vitest, good

### Community 13 - "Çalışma Bağımlılıkları"
Cohesion: 0.40
Nodes (5): dependencies, firebase@^11.10.0, @fontsource/nunito@^5.3.0, firebase, @fontsource/nunito

## Knowledge Gaps
- **13 isolated node(s):** `Supporter Invite`, `Step 10: Deploy (Vercel/Netlify, HTTPS)`, `Email Link Passwordless Sign-in`, `users/{uid}/data/state Document`, `Device-local Fields (merge.js)` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 71 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Sebat v10 Single-file Prototype` connect `Ürün Özellikleri ve Prototip` to `Uygulama Kabuğu ve Ekranlar`, `Namaz Vakti Hesabı`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `renderToday()` (e.g. with `renderToday()` and `render()`) actually correct?**
  _`renderToday()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Supporter Invite`, `Step 10: Deploy (Vercel/Netlify, HTTPS)`, `Email Link Passwordless Sign-in` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `İçerik ve Metinler` be split into smaller, more focused modules?**
  _Cohesion score 0.1117283950617284 - nodes in this community are weakly interconnected._
- **Why does `@fontsource/nunito` connect `Çalışma Bağımlılıkları` to `Uygulama Kabuğu ve Ekranlar`, `Geliştirme Bağımlılıkları`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `render()` (e.g. with `render() router` and `renderPath()`) actually correct?**
  _`render()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Ürün Özellikleri ve Prototip` be split into smaller, more focused modules?**
  _Cohesion score 0.06049213943950786 - nodes in this community are weakly interconnected._