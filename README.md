<div align="center">

# 🎬 AdForge
### AI Commercial Factory — Parallel Multi-Style Video Generation

**Build With AI NYC · March 8, 2026 · Creative Storyteller Track**

[![Gemini](https://img.shields.io/badge/Powered%20by-Gemini%202.5-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Run-4285F4?style=for-the-badge&logo=google-cloud&logoColor=white)](https://cloud.google.com/run)

> *"Tell us your product. We'll research the market, write the script, and generate your commercial in 3 different visual styles — all in under 60 seconds."*

</div>

---

## 🚀 What is AdForge?

**AdForge** is an **interactive, multi-agent AI commercial video pipeline** that transforms a simple product description into fully-produced, style-variant video storyboards — powered entirely by Google Gemini.

Forget single-output AI tools. AdForge generates your commercial in **multiple visual universes simultaneously**:

| 🗡️ Shōnen Anime | 🖍️ Comedy Cartoon | 🎬 Cinematic Realism | 👾 Retro Pixel | 🎨 Watercolor | 💥 Pop Art |
|:---:|:---:|:---:|:---:|:---:|:---:|
| Naruto-style dramatic energy | Shinchan-style playful fun | Christopher Nolan-grade cinematic | 16-bit retro gaming nostalgia | Storybook hand-painted softness | Andy Warhol bold statement |

---

## ✨ The "Aha" Moment

> *"I typed 'wireless earbuds for Gen Z gamers.' AdForge researched the competitive landscape, identified key selling angles, wrote a script, and generated the same commercial in **Naruto anime style, Shinchan cartoon style, and cinematic 8K realism** — all at once. Now I can see which one resonates with my audience before spending a dollar on production."*

This is the future of commercial content creation: **parallel, personalized, and grounded in real market intelligence.**

---

## 🏗️ Multi-Agent Architecture

AdForge orchestrates **4 specialized Gemini-powered agents** in a sequential-then-parallel pipeline:

```
┌──────────────────────────────────────────────────────────────────┐
│                        ORCHESTRATOR                              │
│                 Sequential Research → Parallel Fan-out           │
│                                                                  │
│  ┌─────────────────────┐     ┌───────────────────────────┐       │
│  │  🔍 Market Research  │────▶│  📋 Product Research Agent │       │
│  │       Agent          │     │                           │       │
│  │  • Web search grounding│   │  • USP identification     │       │
│  │  • Competitor analysis │   │  • Emotional hook finding │       │
│  │  • Trend mapping      │   │  • Positioning strategy   │       │
│  └─────────────────────┘     └─────────────┬─────────────┘       │
│                                            │                    │
│                          ┌─────────────────▼──────────────┐     │
│                          │     ✍️  Scripting Agent          │     │
│                          │  • Gemini 3 Pro creative writing│     │
│                          │  • Research-grounded narrative  │     │
│                          │  • Style-agnostic scene breakdowns│   │
│                          └─────────────────┬──────────────┘     │
│                                            │ PARALLEL FAN-OUT    │
│               ┌────────────────────────────▼──────────────────┐  │
│               │          🎨 Scene Director Agent               │  │
│               │                                                │  │
│               │  ┌──────────┐  ┌──────────┐  ┌──────────┐     │  │
│               │  │ Style A  │  │ Style B  │  │ Style C  │     │  │
│               │  │ (Anime)  │  │(Cartoon) │  │(Cinema)  │     │  │
│               │  │          │  │          │  │          │     │  │
│               │  │ ImgGen + │  │ ImgGen + │  │ ImgGen + │     │  │
│               │  │   TTS    │  │   TTS    │  │   TTS    │     │  │
│               │  └──────────┘  └──────────┘  └──────────┘     │  │
│               │           Promise.all() → Progressive UI       │  │
│               └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

### Why This Architecture is Unique

- **Sequential Research, Parallel Generation** — Research phases inform scripting; rendering phases fan-out for maximum speed
- **4 Distinct Agents** — Each with a clear system prompt, schema-enforced JSON output, and dedicated Gemini model
- **Progressive Loading** — Each completed image/audio streams into the comparison grid independently, no waiting for slow requests
- **~15-18 seconds total** for a full 3-style × 5-scene pipeline (versus 60+ seconds if sequential)

---

## ⚙️ Tech Stack

### Core AI & Google Cloud

| Technology | Role | Model |
|---|---|---|
| **Gemini 3 Pro** | Script writing (complex creative reasoning) | `gemini-3-pro-preview` |
| **Gemini 2.5 Flash** | Market + product research (speed + grounding) | `gemini-2.5-flash` |
| **Gemini 2.5 Flash Image** | Parallel scene image generation (16:9, photorealistic/stylized) | `gemini-2.5-flash-image` |
| **Gemini 2.5 Flash TTS** | Per-style voiceover with emotion control | `gemini-2.5-flash-preview-tts` |
| **Google Search Grounding** | Market research grounding — no hallucinated statistics | Built into Gemini API |
| **Google Cloud Run** | Hosted deployment | — |
| **`@google/genai` SDK** | Universal API client for all Gemini calls | v1.35+ |

### Frontend & Build

| Technology | Version | Role |
|---|---|---|
| **React** | 19 | UI framework with concurrent rendering |
| **TypeScript** | 5.8 | Full type safety, schema-matched agent interfaces |
| **Vite** | 6 | Build tool + HMR dev server |
| **Tailwind CSS** | CDN | Utility-first styling |
| **Lucide React** | 0.56 | Icon system |
| **Web Audio API** | Native | Raw PCM audio playback from Gemini TTS |
| **Canvas API** | Native | Video compositing with subtitle burn-in |
| **MediaRecorder API** | Native | WebM export at 5Mbps VP9/Opus |

---

## 🎯 Core Features

### 🔬 Research-Grounded Pipeline
The Market Research Agent uses **Google Search grounding** to pull real competitor data, market trends, and audience psychographics — every claim in the script is rooted in actual market intelligence.

### 🎨 Parallel Multi-Style Storyboard Generation
Select 2-3 visual styles from the style library. AdForge generates **every scene × every style simultaneously** using `Promise.all()`, with a progressive grid that fills in as each image completes.

**Style Library:**
- 🗡️ **Naruto / Shōnen Anime** — Dynamic bold outlines, speed lines, saturated colors
- 🖍️ **Shinchan / Comedy Cartoon** — Rounded characters, exaggerated expressions, flat bright colors
- 🎬 **Cinematic Realism** — Photorealistic 8K, shallow DOF, anamorphic lens flare
- 👾 **Retro Pixel Art** — 16-bit aesthetic, CRT scanline overlay, dithering effects
- 🎨 **Storybook Watercolor** — Gentle brushstrokes, pastel palette, dreamy hand-painted texture
- 💥 **Pop Art** — Ben-Day dots, primary colors, Andy Warhol-inspired halftone

### 🎭 Mix-and-Match Scene Selection
Pick your favorite scene from each style variant to compose a **custom hybrid commercial** — cinematic Scene 1, anime Scene 3, cartoon Scene 5. Then play your personalized mix in full theater mode.

### 🎬 Theater Mode & Video Export
Full-screen cinematic playback with synchronized audio, smooth scene transitions, progress bar, and WebM video export at 1280×720 / 5Mbps with **burnt-in subtitles** composed directly on canvas.

### 📊 Real-Time Token Usage Dashboard
Live tracking of token consumption across all three Gemini model tiers (Director / Painter / Voice), with per-model breakdowns visible in the sidebar during generation.

---

## 🔄 Pipeline Data Flow

```
User Input (product name, audience, selected styles[])
         │
         ▼
Phase 1 ─ Market Research Agent        (~3-5s)
         │  • Google Search grounding
         │  • Competitor + trend analysis
         │  • Returns structured JSON research brief
         ▼
Phase 2 ─ Product Research Agent       (~2-3s)
         │  • USP identification
         │  • Emotional hook discovery
         │  • Tagline + key message synthesis
         ▼
Phase 3 ─ Scripting Agent              (~3-5s)
         │  • Gemini 3 Pro creative writing
         │  • 4-6 style-agnostic scenes
         │  • Hook → Problem → Solution → Feature → CTA arc
         ▼
Phase 4 ─ Scene Director (PARALLEL)    (~3-5s concurrently)
         │  For each selected style × each scene:
         │  ├── Image: Gemini 2.5 Flash Image (16:9)
         │  └── Audio: Gemini TTS (emotion + voice matched to style)
         ▼
Comparison Grid → Theater Playback → WebM Export
```

**State Machine:** `IDLE → RESEARCHING → ANALYZING → SCRIPTING → GENERATING_STYLES → READY → THEATER`

---

## 📂 Project Structure

```
adforge/
├── index.html              # Entry: Tailwind CDN, Inter font, import maps
├── index.tsx               # React root mount
├── App.tsx                 # Main UI: Video Orchestrator, Storyboard, Theater, Export
├── geminiService.ts        # Multi-agent orchestrator: blueprint + image + TTS
├── types.ts                # TypeScript interfaces: Scene, Blueprint, TokenUsage, AppStatus
├── vite.config.ts          # Vite config with environment API key injection
├── package.json            # Dependencies: React 19, @google/genai, Lucide
├── tsconfig.json           # TypeScript strict config
└── ADFORGE_PRD.md          # Full Product Requirements Document (1058 lines)
```

---

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- A Google Gemini API key (paid tier recommended for production models)

### Installation

```bash
git clone https://github.com/your-username/adforge.git
cd adforge
npm install
```

### Configuration

```bash
# Set your Gemini API key
export GEMINI_API_KEY="your_api_key_here"
```

> **Note:** AdForge uses `gemini-3-pro-preview` and `gemini-2.5-flash-image` — both require a **paid API key**. When running in Google AI Studio, use the key selector UI built into the app.

### Run Locally

```bash
npm run dev
# Open http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

### Deploy to Google Cloud Run

```bash
# Build and push Docker image
gcloud builds submit --tag gcr.io/YOUR_PROJECT/adforge
gcloud run deploy adforge \
  --image gcr.io/YOUR_PROJECT/adforge \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key
```

---

## 🧠 Agent Specifications

### Agent 1 — Market Research Agent
- **Model:** `gemini-2.5-flash` + Google Search grounding
- **Output:** Competitors, audience demographics, pain points, purchase motivations, market trends, recommended ad angles
- **Anti-hallucination:** Every data point backed by live web search results

### Agent 2 — Product Research Agent
- **Model:** `gemini-2.5-flash`
- **Input:** Market research brief + product description
- **Output:** USPs, tagline, key message, emotional hook, visual must-haves, tone

### Agent 3 — Scripting Agent
- **Model:** `gemini-3-pro-preview` (complex creative reasoning)
- **Input:** Full research briefs + user audience/style preferences
- **Output:** 4-6 scene commercial script with narration text, visual descriptions, emotion tags, scene type labels
- **Critical constraint:** Output is **style-agnostic** — no visual style references in the script

### Agent 4 — Scene Director (Fan-out Executor)
- **Models:** `gemini-2.5-flash-image` (images) + `gemini-2.5-flash-preview-tts` (audio)
- **Parallelism:** `Promise.all()` across all styles × scenes
- **Image prompt formula:** `visual_description + style.imageStyleToken + emotion + "16:9 commercial quality"`
- **Voice:** Matched to style (Kore/energetic for anime, Puck/playful for cartoon, Charon/serious for cinematic)

---

## 📊 Performance Targets

| Metric | Target |
|---|---|
| Full pipeline (3 styles × 5 scenes) | < 20 seconds |
| Research phases (sequential) | ~8-11 seconds |
| Style generation (parallel) | ~3-5 seconds |
| Total API calls per run | < 35 |
| Token budget per run | < 50,000 tokens |
| Video export quality | 1280×720 @ 5Mbps VP9/Opus |

---

## 🎨 UI/UX Highlights

- **Glassmorphism design system** — `backdrop-filter: blur(12px)` panels on dark `#0f172a` background
- **Progressive comparison grid** — Each cell updates as soon as that style+scene image completes (no batched reveal)
- **Agent progress dashboard** — Per-agent status bars with real-time milestone text
- **Theater mode** — Full-screen immersive playback with gradient overlays, scene counter, and glowing progress bar
- **Hover-to-play** — Hover any scene card to reveal a play button for single-scene audio preview
- **Retry per scene** — Individual scene cards show error state with one-click regeneration
- **Export flow** — Canvas compositing with per-scene subtitle burn-in, exported as WebM via MediaRecorder

---

## 🏆 Hackathon Judging Alignment

| Criteria (Weight) | How AdForge Scores |
|---|---|
| **Innovation & Multimodal UX (40%)** | Parallel style generation across 6 visual worlds is unprecedented. Mix-and-match scene selection breaks the "one output" paradigm. No prompt engineering required — users select preferences, agents do everything. |
| **Technical Implementation (30%)** | 4 distinct Gemini-powered agents, `Promise.all()` parallel fan-out, schema-enforced JSON agent outputs, Google Search grounding, Web Audio API raw PCM decoding, Canvas video compositing, Cloud Run deployment. |
| **Demo & Presentation (30%)** | *"Watch the same gaming earbuds commercial rendered in Naruto style, Shinchan style, and Nolan cinematic — simultaneously."* The comparison reveal IS the demo. No explanation needed. |

### What Makes AdForge Unique vs. Competition

| Advantage | Details |
|---|---|
| **Novel concept** | No existing tool generates the same commercial across multiple visual styles simultaneously |
| **Real market intelligence** | Web search grounding ensures no hallucinated statistics |
| **True multi-agent orchestration** | 4 agents with clear roles, clean sequential→parallel topology |
| **5+ Google AI technologies** | Gemini 3 Pro, 2.5 Flash, Flash Image, TTS, Search Grounding |
| **Interactive output** | Style picker → pipeline → comparison grid → theater → export |
| **Demo-native design** | The product IS the demo — no slides needed |

---

## 🛡️ Error Handling & Reliability

- **Exponential backoff retry** (`3 retries`, `1s → 2s → 4s delay`) on all API calls
- **Smart error discrimination** — 4xx errors (except 429) skip retries immediately; 5xx and 429 trigger backoff
- **Per-scene retry** — Individual scenes that fail show an in-card "Fix Scene" button
- **AI Studio key selector integration** — `window.aistudio.openSelectKey()` triggers when API key issues are detected
- **Progressive generation** — Pipeline doesn't block on any single scene; completed assets stream to UI immediately

---

## 📋 API Schema Reference

### Commercial Script (Agent 3 Output)
```typescript
interface CommercialScript {
  title: string;
  total_duration_seconds: number;
  scenes: Array<{
    scene_id: number;
    narration_text: string;        // Exact voiceover words
    visual_description: string;    // Style-agnostic visual spec
    emotion: "excited" | "serious" | "playful" | "dramatic" | "calm" | "urgent";
    duration_seconds: number;
    scene_type: "hook" | "problem" | "solution" | "feature" | "social_proof" | "cta";
  }>;
}
```

### Style Profile
```typescript
interface StyleProfile {
  id: string;
  name: string;
  emoji: string;
  imageStyleToken: string;         // Injected into every image prompt for this style
  voiceConfig: {
    voiceName: string;             // Gemini TTS voice (Kore, Puck, Charon, etc.)
    defaultEmotion: string;
  };
  colorAccent: string;
  description: string;
}
```

---

## 👥 Team

**AdForge** was built in 2 hours at **Build With AI NYC** (March 8, 2026) as a **4-person team** submission to the Creative Storyteller + Live Agent track.

---

## 📄 License

MIT License — built for the Build With AI NYC hackathon.

---

<div align="center">

**AdForge doesn't just generate ads — it gives you a creative agency in your browser.**

*The future of commercial production is parallel, personalized, and powered by Gemini.*

[![Build With AI NYC](https://img.shields.io/badge/Build%20With%20AI-NYC%202026-FF6B35?style=for-the-badge)](https://buildwithai.nyc)

</div>
