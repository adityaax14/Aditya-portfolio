# ADITYA // LAB — Interactive 3D Developer Portfolio

An interactive, scroll-choreographed 3D liquid-chrome portfolio built with **React**, **TypeScript**, **Three.js (`@react-three/fiber` + `@react-three/drei`)**, and **Tailwind CSS** for **Aditya** (B.Tech CSE @ MIT Manipal).

Designed around four seamless 3D chambers (`01 ORIGIN` → `02 BUILDS` → `03 ENGINE` → `04 IMPACT & HIRE`), the site pairs custom GLSL shaders and interactive 3D geometry with recruiter-focused engineering case studies, an interactive pipeline simulator, a guided story tour, a 3D mini-game, and an in-browser command terminal.

---

## Key Features

### 4 Interactive 3D Chambers (`LiquidChromeLabCanvas`)
1. **01 ORIGIN — Orbital Liquid-Chrome Core**: Draggable chrome orbital sculpture (`OrbitalSculpture`) with rushing plasma conduits and clickable milestone pods.
2. **02 BUILDS — Cyber Globe & Conduit Junction**: Drag-rotatable 3D wireframe/shader Cyber Globe (`NeuralConduitJunction`) synced to four surrounding project regions (**BreakMyAPI**, **PrepAI**, **CabShare**, **PlaylistHub**, plus upcoming/campus builds **Campus Lost & Found** and **Order of Chaos**) with dynamic liquid-filling shader pipes.
3. **03 ENGINE — AD-07 Reactor Chamber**: Exposed electric-purple plasma core (`ReactorChamber`) highlighting programming languages, AI/RAG stack, backend frameworks, infrastructure tools, and competitive programming credentials.
4. **04 IMPACT & HIRE — Orbital Transmission Relay Beacon**: Interactive 3D parabolic chrome uplink dish (`TransmissionRelayBeacon`) with expanding transmission wave rings and orbiting satellite nodes representing internships, leadership, and contact uplink.

### Interactive Engineering & Recruiter Experience
- **Recruiter TL;DR Modal**: One-click summary of shipped projects, live demos, metrics, credentials, and downloadable PDF resume.
- **Guided 6-Beat Story Tour (`StoryTourOverlay`)**: Interactive chapter walkthrough connecting architecture decisions to outcomes.
- **Architecture & Pipeline Sandbox (`ArchitectureSandbox`)**: Interactive step-by-step system simulator inside project case studies, including **BreakMyAPI**'s Human-in-the-Loop (HITL) approval gate.
- **3D Reactor Target Mini-Game (`GameHudOverlay` + `ReactorGameTargets`)**: 30-second interactive target challenge embedded directly in the 3D scene.
- **In-Browser CLI (`CommandTerminal`)**: Keyboard-friendly terminal (`>_ CLI`) to inspect profile data, stack, projects, and trigger navigation.
- **Optional Synth SFX (`soundFX`)**: Muted-by-default Web Audio API feedback toggle in the top bar.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5.6, Vite 5, Tailwind CSS 3 |
| **3D & Shaders** | Three.js 0.169, `@react-three/fiber`, `@react-three/drei`, custom GLSL vertex/fragment shaders |
| **Icons & Audio** | Lucide React, Web Audio API (`src/utils/sound.ts`) |
| **Deployment** | Vercel (`vercel.json`) |

---

## Project Structure

```text
├── public/
│   ├── Aditya_Resume.pdf          # Served PDF resume
│   └── projects/                  # Project showcase screenshots
│       ├── breakmyapi.png
│       ├── cabshare.png
│       ├── playlisthub.jpg
│       └── prepai.jpg
├── src/
│   ├── components/
│   │   ├── three/
│   │   │   └── LiquidChromeLabCanvas.tsx  # 4-stage R3F scene, shaders & 3D rigs
│   │   ├── ArchitectureSandbox.tsx        # Interactive node pipeline simulator
│   │   ├── CommandTerminal.tsx            # Interactive CLI overlay
│   │   ├── DetailModal.tsx                # Project / skill / track deep-dive modal
│   │   ├── GameHudOverlay.tsx             # 3D target mini-game HUD
│   │   ├── HeroSection.tsx                # Stage 01 overlay
│   │   ├── Navbar.tsx                     # Top nav, SFX toggle, TL;DR, CLI, Resume
│   │   ├── ProjectsSection.tsx            # Stage 02 4-quadrant project showcase
│   │   ├── RecruiterSummaryModal.tsx      # Recruiter quick brief modal
│   │   ├── SkillsSection.tsx              # Stage 03 technical arsenal & credentials
│   │   ├── StoryTourOverlay.tsx           # 6-beat guided tour
│   │   └── TrackAndContactSection.tsx     # Stage 04 experience & transmission uplink
│   ├── data/
│   │   └── resume.ts                      # Structured resume, projects, links & stack data
│   ├── utils/
│   │   └── sound.ts                       # Web Audio API synth effects
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## Local Development

### Prerequisites
- Node.js 18+ (tested with Node 22)
- npm 9+

### Setup & Run
```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Type-check and create production build
npm run build

# Preview production build locally
npm run preview
```

---

## Deploying to Vercel

### Option A: Vercel CLI
```bash
# Authenticate (one-time)
vercel login

# Deploy preview / link project
vercel

# Deploy to production
vercel --prod
```

### Option B: GitHub + Vercel Dashboard
1. Push this repository to GitHub (`git push -u origin main`).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects **Vite** via `vercel.json` (`npm run build` → `dist/`) and deploys with SPA routing enabled.

---

## Links

- **GitHub**: [github.com/adityaax14](https://github.com/adityaax14)
- **LinkedIn**: [linkedin.com/in/aditya-4b3147380](https://www.linkedin.com/in/aditya-4b3147380/)
- **Email**: [combatisop@gmail.com](mailto:combatisop@gmail.com)
