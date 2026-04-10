# HYBRID SYSTEM: Ayanokoji × Jinwoo
### 52-Week Elite RPG Productivity System

A cinematic, mobile-first PWA that fuses the cold strategic UI of Classroom of the Elite (COTE) with the dark fantasy RPG system panels of Solo Leveling.

---

## ⚡ QUICK START

```bash
# 1. Clone or extract the project
cd hybrid-system

# 2. Install dependencies
npm install

# 3. Run dev server (http://localhost:5173)
npm run dev

# 4. Build for production
npm run build

# 5. Preview production build locally
npm run preview
```

---

## 📁 PROJECT STRUCTURE

```
hybrid-system/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.tsx                         # Root app with routing + settings drawer
│   ├── main.tsx                        # React entry point
│   ├── index.css                       # Full RPG dark design system
│   ├── types/
│   │   └── index.ts                    # All TypeScript interfaces
│   ├── lib/
│   │   └── db.ts                       # IndexedDB (Dexie.js) — all persistence
│   ├── store/
│   │   └── systemStore.ts              # Zustand global state
│   ├── utils/
│   │   └── scoring.ts                  # Scoring engine, XP, stage gates, quotes
│   └── components/
│       ├── shared/
│       │   ├── LoadingScreen.tsx       # Cinematic boot animation
│       │   ├── Onboarding.tsx          # 5-step first-launch flow
│       │   ├── BottomNav.tsx           # 5-tab navigation
│       │   ├── LevelUpOverlay.tsx      # Level-up animation overlay
│       │   ├── StageAdvancementOverlay.tsx  # Stage unlock cinematic
│       │   └── AchievementPopup.tsx    # Achievement unlock popup
│       ├── dashboard/
│       │   ├── Dashboard.tsx           # Main system home
│       │   ├── StageBanner.tsx         # Stage + week progress
│       │   ├── XPPanel.tsx             # XP bar + level display
│       │   ├── StatusPanel.tsx         # Today's completion ring
│       │   ├── QuoteBlock.tsx          # Daily quote (COTE/SL)
│       │   └── WeeklySnapshot.tsx      # Week score preview
│       ├── tasks/
│       │   ├── DailyTasks.tsx          # Main task page with day mode
│       │   ├── TaskCard.tsx            # Collapsible task card
│       │   ├── Stage1Tasks.tsx         # All Stage 1 tasks (6 categories)
│       │   ├── Stage2Tasks.tsx         # Stage 2 tasks (influence, etc.)
│       │   └── Stage3Tasks.tsx         # Stage 3 tasks (chaos, etc.)
│       ├── stats/
│       │   └── StatsPage.tsx           # Solo Leveling stat window + radar
│       ├── missions/
│       │   └── MissionsPage.tsx        # Missions, predictions, weekly ops
│       ├── music/
│       │   └── MusicPlayer.tsx         # Audio player + Pomodoro + particles
│       └── settings/
│           └── SettingsPage.tsx        # All settings + export/import
├── index.html
├── vite.config.ts                      # Vite + PWA plugin config
├── tailwind.config.js                  # Dark RPG design tokens
├── tsconfig.json
└── package.json
```

---

## 🎮 CORE FEATURES

### Stage System
| Stage | Name | Weeks | Exit Criteria |
|-------|------|-------|---------------|
| 1 | Foundation | 1–12 | ≥85% score for 2 consecutive weeks |
| 2 | Strategy & Control | 13–28 | ≥80% score + influence ≥60% + prediction ≥70% |
| 3 | High-Stakes Adaptation | 29–52 | ≥75% score + mission ≥80% + chaos ≥80% |

### Stage 1 Early Graduation
Stage 2 can be unlocked as early as end of Week 5 if ALL conditions met:
- 14 consecutive days compliance
- Stage score ≥ 85%
- Observation accuracy ≥ 80% (daily) + 80% (weekly, 2 weeks)
- Training ≥ 90%, Journaling ≥ 90%
- Phone boundary + micro-skill ≥ 80%
- Wake adherence ≥ 70% trending to 90%

### Day Mode System
| Mode | Workload | XP Multiplier | Streak |
|------|----------|----------------|--------|
| 🟢 Green | Full tasks | 100% | ✓ |
| 🟡 Yellow | Reduced | 70% | ✓ |
| 🔴 Red | Anchors only | 40% | ✓ (⚠️ warning) |

### Scoring Weights

**Stage 1:**
- Wake Time: 15% | Training: 20% | Daily Observation: 20%
- Weekly Observation: 15% | Journaling: 15% | Phone: 7.5% | Micro-skill: 7.5%

**Stage 2:**
- Influence Daily: 25% | Prediction: 20% | Emotional Control: 20%
- Physical: 10% | Theme Progress: 10% | Reflection: 5% | Tactic: 5% | Journal: 5%

**Stage 3:**
- Failure Cycles: 20% | Chaos Adaptation: 20% | Mission Score: 20%
- Influence Adoption: 20% | Physical: 10% | System Log: 10%

### XP System
- Level 1–100, each level requires `100 + level × 50` XP
- Task completion → XP based on stage score × day mode multiplier
- Focus sessions → 50 XP each
- Achievements → 25–5000 XP bonuses
- Mission ranks: E=25 | D=75 | C=150 | B=300 | A=500 | S=1000 XP

---

## 📱 PWA INSTALLATION

### On Android (Chrome):
1. Open the app URL in Chrome
2. Tap the "Install" banner or ⋮ menu → "Add to Home Screen"
3. The app installs as a standalone dark-mode app

### On iOS (Safari):
1. Open the app URL in Safari
2. Tap the Share button (□↑)
3. Tap "Add to Home Screen"
4. Tap "Add"

### Desktop (Chrome/Edge):
1. Click the install icon (⊕) in the address bar
2. Click "Install"

---

## 🚀 DEPLOYMENT

### Vercel (Recommended — Free)
```bash
npm install -g vercel
npm run build
vercel --prod
```

### Netlify
```bash
npm run build
# Drag the `dist/` folder to app.netlify.com
# Or: netlify deploy --prod --dir=dist
```

### GitHub Pages
```bash
npm run build
# Push dist/ to gh-pages branch
# Or use the gh-pages npm package
```

### Self-host (any static server)
```bash
npm run build
# Serve the `dist/` directory
# Nginx example:
# location / { try_files $uri $uri/ /index.html; }
```

---

## 🔧 CUSTOMIZATION

### Adding Custom Fonts
Edit `index.html` Google Fonts link and `tailwind.config.js` fontFamily section.

### Changing Accent Colors
Edit `src/index.css` CSS classes: `.neon-text`, `.neon-border`, `.xp-bar-fill`

### Adding New Tasks
1. Add fields to `src/types/index.ts` → `DailyRecord`
2. Add scoring weight to `src/utils/scoring.ts`
3. Add UI in the relevant `StageXTasks.tsx`

### Adding Achievements
Edit `ACHIEVEMENTS_CATALOG` array in `src/utils/scoring.ts`

---

## 🛠 TECH STACK

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Styling | TailwindCSS + custom CSS |
| Animation | Framer Motion |
| State | Zustand |
| Database | Dexie.js (IndexedDB) |
| Charts | Recharts |
| PWA | vite-plugin-pwa + Workbox |
| Build | Vite 5 |

---

## 📊 DATA STORAGE

All data is stored locally in IndexedDB via Dexie.js. No server required.

**Tables:**
- `profile` — user settings and configuration
- `xp` — level and XP tracking
- `daily` — daily task completion records
- `weekly` — weekly summary and scores
- `predictions` — Stage 2 prediction lab entries
- `missions` — Stage 3 mission debriefs
- `achievements` — unlocked badges
- `workouts` — training session history
- `playlists` — music playlist metadata

**Export/Import:**
Settings → Data Management → Export Backup (JSON)
Full restore via Import Backup.

---

## ⚠️ KNOWN LIMITATIONS

- Music player requires local file upload (no streaming)
- Push notifications require HTTPS deployment (not localhost)
- IndexedDB data is browser/device specific; use Export to backup
- PWA icons (pwa-192x192.png, pwa-512x512.png) need to be added to `/public/` for full install support

---

## 🎯 THE PLAN BEHIND THE APP

**12-Month Hybrid Plan (Ayanokoji × Jinwoo) — 2–4–6 Final**

The philosophy fuses two elite archetypes:
- **Ayanokoji Kiyotaka** (COTE): cold rationality, strategic observation, precision manipulation
- **Sung Jin-Woo** (Solo Leveling): relentless grinding, system mastery, exponential growth

The result: a real-life RPG system that trains discipline, perception, physical capability, social influence, and adaptation under pressure — over 52 weeks.

---

*Built for operators who refuse mediocrity.*
