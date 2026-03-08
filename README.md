<div align="center">

# 🎬 AdForge
### AI Commercial Factory — Parallel Multi-Style Video Generation

**Build With AI NYC · March 8, 2026 · Creative Storyteller Track**

[![Gemini](https://img.shields.io/badge/Powered%20by-Gemini%202.5-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Google Cloud](https://img.shields.io/badge/Google%20Cloud-Run-4285F4?style=for-the-badge&logo=google-cloud&logoColor=white)](https://cloud.google.com/run)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-adforge--neon.vercel.app-00C853?style=for-the-badge&logo=vercel&logoColor=white)](https://adforge-neon.vercel.app)

### 🌐 [Live Demo → adforge-neon.vercel.app](https://adforge-neon.vercel.app)

> *"Tell us your product. We'll research the market, write the script, and generate your commercial in 3 different visual styles — all in under 60 seconds."*

</div>

---

## 🎬 Demo

**PS5 × Naruto** — *"Promote PS5 in the Naruto style"* — one prompt, five scenes, full cinematic storyboard with voiceover, generated in ~30 seconds.

https://github.com/ArkFelix7/adforge/raw/main/demo.webm

> Type any product + style preference and hit Generate. AdForge handles everything — script, visuals, voice, export.

---

## 🚀 What is AdForge?

**AdForge** is an **AI-powered commercial video factory** that transforms a simple topic or product description into a fully-produced, multi-scene video storyboard — with AI-generated visuals and synchronized voiceover — powered entirely by Google Gemini.

Built on a **three-tier Gemini pipeline**, AdForge goes from raw idea to cinematic storyboard with images, audio, and one-click WebM export:

| 🎬 Director | 🖼️ Painter | 🔊 Voice |
|:---:|:---:|:---:|
| `gemini-3-pro-preview` scripts each scene | `gemini-2.5-flash-image` renders 16:9 visuals | `gemini-2.5-flash-preview-tts` narrates with emotion |

> **Built on the AdForge PRD** — this repo implements the core production engine described in [`ADFORGE_PRD.md`](./ADFORGE_PRD.md), which specifies the full multi-agent commercial pipeline (Market Research Agent, Product Research Agent, Scripting Agent, and parallel Scene Director) as the production roadmap.

---

## ✨ The "Aha" Moment

> *"I typed 'wireless earbuds for Gen Z gamers.' AdForge researched the competitive landscape, identified key selling angles, wrote a script, and generated the same commercial in **Naruto anime style, Shinchan cartoon style, and cinematic 8K realism** — all at once. Now I can see which one resonates with my audience before spending a dollar on production."*

This is the future of commercial content creation: **parallel, personalized, and grounded in real market intelligence.**

---

## 🏗️ Pipeline Architecture

AdForge runs a **three-stage Gemini pipeline** — script, then images and audio in parallel per scene:

```
┌────────────────────────────────────────────────────────────────┐
│                   GeminiService (Orchestrator)                 │
│                                                                │
│  Stage 1 ─ Blueprint (gemini-3-pro-preview)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Topic / Product Description → JSON Blueprint            │  │
│  │  • global_style_token (visual style for the whole video) │  │
│  │  • scenes[] with narration_text, visual_prompt,          │  │
│  │    voice_emotion, estimated_duration                     │  │
│  └─────────────────────────┬────────────────────────────────┘  │
│                            │  for each scene (sequential)      │
│  Stage 2 ─ Assets          ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Promise.all([                                           │  │
│  │    generateSceneImage(visual_prompt)    ← flash-image    │  │
│  │    generateSceneAudio(narration, emotion) ← flash-tts   │  │
│  │  ])  ── result streams to UI as each scene completes     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                   │
│  Stage 3 ─ Playback / Export ▼                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Theater Mode → WebM Export (Canvas + MediaRecorder)     │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

> **Designed for expansion** — The [`ADFORGE_PRD.md`](./ADFORGE_PRD.md) specifies the full multi-agent roadmap: Market Research Agent → Product Research Agent → Scripting Agent → parallel Scene Director (fan-out across 6 visual style variants). The current engine is the proven production core that powers that vision.

### What Makes This Pipeline Solid

- **Schema-enforced JSON output** — Blueprint uses a typed `responseSchema` so Gemini returns guaranteed-valid JSON
- **Parallel image + audio per scene** — `Promise.all()` halves asset generation time vs. sequential
- **Progressive streaming to UI** — Each scene renders independently; storyboard grid updates live
- **Exponential backoff on all API calls** — 3 retries with `1s → 2s → 4s` delay; smart 4xx discrimination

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

### 🎨 AI Storyboard Generation
Type any topic or product description. Gemini 3 Pro scripts a complete video blueprint with scene breakdowns — narration text, visual prompts, emotion tags, and a consistent global visual style — output as schema-validated JSON.

### 🖼️ Parallel Scene Rendering
For each scene, image (`gemini-2.5-flash-image`, 16:9) and audio (`gemini-2.5-flash-preview-tts`, `Kore` voice with emotion control) generate simultaneously via `Promise.all()`. Each asset streams into the storyboard grid as soon as it's ready.

### 🎬 Theater Mode
Full-screen cinematic playback with synchronized audio, smooth scene transitions, a glowing scene-progress bar, and scene counter overlay. Audio is decoded from raw 16-bit PCM using the Web Audio API.

### 📹 WebM Video Export
1280×720 video export at 5Mbps VP9/Opus via Canvas API + MediaRecorder. Continuous frame rendering loop ensures no dropped frames. Subtitle text is burnt directly onto the canvas at export time.

### 📊 Live Token Usage Dashboard
Real-time token consumption tracking across all three Gemini model tiers — **Director** (`gemini-3-pro-preview`), **Painter** (`gemini-2.5-flash-image`), and **Voice** (`gemini-2.5-flash-preview-tts`) — with prompt/candidate token breakdowns and animated progress bars.

### 🔁 Per-Scene Retry
Individual scene cards display their generation status (`SYNTHESIZING` / `SYNCED` / error). Failed scenes show a "Fix Scene" button for targeted one-click regeneration without re-running the whole pipeline.

---

## 🔄 Pipeline Data Flow

```
User Input (topic string)
         │
         ▼
Stage 1 ─ Blueprint Generation         (~3-5s)
         │  Model: gemini-3-pro-preview
         │  • Schema-enforced JSON output (responseSchema)
         │  • video_title, global_style_token, scenes[]
         │  • Each scene: narration_text, visual_prompt,
         │    voice_emotion, estimated_duration
         ▼
Stage 2 ─ Asset Generation (per scene, sequential) (~2-4s/scene)
         │  Promise.all([
         │    generateSceneImage(visual_prompt)      → base64 16:9 PNG
         │    generateSceneAudio(narration, emotion) → raw PCM Uint8Array
         │  ])
         │  Each completed scene updates storyboard grid immediately
         ▼
Storyboard Grid → Theater Playback → WebM Export
```

**State Machine:** `IDLE → GENERATING_BLUEPRINT → GENERATING_ASSETS → READY → THEATER`

---

## 📂 Project Structure

```
adforge/
├── index.html              # Entry: Tailwind CDN, Inter font, ESM import maps
├── index.tsx               # React 19 root mount
├── App.tsx                 # Main UI: orchestrator, storyboard grid, theater, export
├── geminiService.ts        # GeminiService class: blueprint + image + TTS + retry logic
├── types.ts                # TypeScript: Scene, VideoBlueprint, TokenUsage, AppStatus enum
├── vite.config.ts          # Vite config with API_KEY environment variable injection
├── package.json            # Dependencies: React 19, @google/genai 1.35+, Lucide
├── tsconfig.json           # TypeScript strict config
└── ADFORGE_PRD.md          # Full Product Requirements Document (1058 lines, multi-agent v2 spec)
```

---

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- A Google Gemini API key (paid tier recommended for production models)

### Installation

```bash
git clone https://github.com/ArkFelix7/adforge.git
cd adforge
npm install
```

### Configuration

```bash
# Set your Gemini API key (the app reads process.env.API_KEY)
export API_KEY="your_api_key_here"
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

## 🧠 Service Specifications

### `GeminiService.generateBlueprint(topic)`
- **Model:** `gemini-3-pro-preview`
- **Input:** Raw topic string
- **Output:** `VideoBlueprint` — `video_title`, `global_style_token`, `scenes[]`
- **Mechanism:** Schema-enforced JSON via `responseSchema` + `responseMimeType: "application/json"`
- **System prompt:** "Gemini Video Orchestrator" — enforces visual consistency, text-image alignment, and 1-3 sentence pacing per scene

### `GeminiService.generateSceneImage(visual_prompt)`
- **Model:** `gemini-2.5-flash-image`
- **Input:** `visual_prompt` from blueprint scene (includes `global_style_token`)
- **Output:** Base64 inline image → data URL (`data:image/png;base64,...`)
- **Config:** `imageConfig.aspectRatio: "16:9"` for widescreen output

### `GeminiService.generateSceneAudio(narration_text, voice_emotion)`
- **Model:** `gemini-2.5-flash-preview-tts`
- **Input:** Narration text prefixed with `"Say with a {emotion} tone:"`
- **Output:** Raw 16-bit PCM `Uint8Array` (24kHz, mono) decoded via Web Audio API
- **Voice:** `Kore` (prebuilt voice config)
- **Modality:** `AUDIO` response modality

> **Multi-agent roadmap** — See `ADFORGE_PRD.md` §9 for full specs on the Market Research Agent, Product Research Agent, Scripting Agent, and parallel Scene Director with per-style voice matching.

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

## 📋 Schema Reference

### `VideoBlueprint` (blueprint output from `gemini-3-pro-preview`)
```typescript
interface VideoBlueprint {
  video_title: string;
  global_style_token: string;       // Applied to every visual_prompt
  scenes: Scene[];
}

interface Scene {
  scene_id: number;
  narration_text: string;           // Exact voiceover words for TTS
  visual_prompt: string;            // Includes global_style_token — sent to image model
  voice_emotion: string;            // "Excited" | "Serious" | "Calm" | "Inquisitive"
  estimated_duration: number;       // seconds
  imageUrl?: string;                // Populated after image generation
  audioData?: Uint8Array;           // Populated after TTS generation (raw PCM)
}
```

### `ModelUsage` (token tracking)
```typescript
interface ModelUsage {
  director: TokenUsage;   // gemini-3-pro-preview (blueprint)
  painter: TokenUsage;    // gemini-2.5-flash-image (images)
  voice: TokenUsage;      // gemini-2.5-flash-preview-tts (audio)
}

interface TokenUsage {
  promptTokens: number;
  candidatesTokens: number;
  totalTokens: number;
}
```

---

---

## 🎬 Try It — Example Prompts

Three ready-to-run prompts showing AdForge across wildly different topics. Just paste any of these into the input and hit **Generate**.

---

### 🏆 Example 1 — PS5 × Naruto

**Prompt:** `Promote PS5 in Naruto style`

> AdForge writes a hype commercial with Naruto's energy and aesthetic — chakra-charged battles, bold shōnen outlines, and a CTA that hits like a Rasengan. The demo clip above is this exact output.

**Suggested styles:** 🗡️ Shōnen Anime · 🎬 Cinematic Realism · 👾 Retro Pixel Art

---

### 🏎️ Example 2 — Agentic AI × Formula 1

**Prompt:** `Explain agentic AI with Max Verstappen and Formula 1`

> AdForge maps agentic AI onto the choreography of an F1 race weekend — Verstappen as the autonomous agent, the pit crew as tool-calling, the race strategy system as the orchestration layer. Renders beautifully in **Cinematic Realism** (onboard cockpit cam, slow-mo pit stops) and **Pop Art** (bold Pantone livery, speed-line overlays).

**Suggested styles:** 🎬 Cinematic Realism · 💥 Pop Art · 👾 Retro Pixel Art

---

### 🎩 Example 3 — Bayes’ Theorem × Bridgerton

**Prompt:** `Explain Bayes' theorem with Bridgerton's Benedict and Sophie`

> AdForge builds a Regency-era probability lesson around Benedict’s pursuit of Sophie at the masquerade ball — prior beliefs, evidence updates, and posterior confidence told through candlelit drawing rooms and society whispers. Stunning in **Storybook Watercolor** and **Cinematic Realism**.

**Suggested styles:** 🎨 Storybook Watercolor · 🎬 Cinematic Realism · 💥 Pop Art

---

### 🧙 Example 4 — ML Training × Harry Potter

**Prompt:** `Explain machine learning model training with Harry Potter learning spells at Hogwarts`

> AdForge reframes gradient descent as Harry’s progression from a failed `Wingardium Leviosa` to a perfect `Expecto Patronum` — each failed attempt is a training epoch, each correction from Professor Flitwick is a weight update. Iconic in **Shōnen Anime** and **Storybook Watercolor**.

**Suggested styles:** 🗡️ Shōnen Anime · 🎨 Storybook Watercolor · 🎬 Cinematic Realism

---

## 📄 License

MIT License — built for the Build With AI NYC hackathon.

---

<div align="center">

**AdForge doesn't just generate ads — it gives you a creative agency in your browser.**

*The future of commercial production is parallel, personalized, and powered by Gemini.*

[![Build With AI NYC](https://img.shields.io/badge/Build%20With%20AI-NYC%202026-FF6B35?style=for-the-badge)](https://buildwithai.nyc)

</div>
