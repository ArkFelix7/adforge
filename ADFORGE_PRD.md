# Product Requirements Document (PRD)
# Gemini Content Factory v2: Multi-Agent Commercial Video Pipeline

**Project:** Gemini Content Factory v2 — "AdForge"
**Hackathon:** Build With AI NYC — March 8, 2026
**Track:** Creative Storyteller (with Live Agent elements)
**Team Size:** 4 | **Time Budget:** 2 hours
**Last Updated:** March 8, 2026

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Current State Analysis](#2-current-state-analysis)
3. [Gap Analysis: Current vs. Hackathon Requirements](#3-gap-analysis)
4. [Product Vision & Value Proposition](#4-product-vision)
5. [Target Users & Use Cases](#5-target-users)
6. [Core Feature Requirements](#6-core-features)
7. [Multi-Agent Architecture](#7-multi-agent-architecture)
8. [Parallel Style Pipeline (The Differentiator)](#8-parallel-style-pipeline)
9. [Detailed Agent Specifications](#9-agent-specifications)
10. [Frontend Interactive UX Requirements](#10-frontend-ux)
11. [Technical Architecture & System Design](#11-technical-architecture)
12. [Data Flow & Sequence Diagrams](#12-data-flow)
13. [API Integration Map](#13-api-integration)
14. [File Structure & Codebase Plan](#14-file-structure)
15. [Implementation Sprint Plan](#15-sprint-plan)
16. [Demo & Judging Alignment](#16-demo-alignment)
17. [Risk Register & Mitigations](#17-risks)
18. [Success Metrics](#18-success-metrics)
19. [Appendix: Prompt Templates](#19-appendix)

---

## 1. Executive Summary

### What We're Building

**AdForge** transforms the existing Gemini Content Factory (a linear topic→script→scenes video generator) into an **interactive, multi-agent commercial video pipeline** that:

1. **Researches** the market and product autonomously (Market Research Agent + Product Research Agent)
2. **Scripts** a compelling commercial narrative grounded in real data (Scripting Agent)
3. **Generates 2-3 style-variant storyboards in parallel** personalized to audience preferences — e.g., anime (Naruto), cartoon (Shinchan), cinematic realism (Nolan), retro pixel art, etc. (Scene Director Agent)
4. **Presents all variants simultaneously** in an interactive comparison UI where users can mix-and-match scenes across styles

### Why This Wins the Hackathon

| Judging Criteria (Weight) | How We Score Maximum |
|---|---|
| Innovation & Multimodal UX (40%) | Parallel style generation is unprecedented. Interactive comparison UI breaks the "one-output" paradigm. Users don't type prompts — they select preferences and the agents do everything. |
| Technical Implementation (30%) | 4+ distinct Gemini-powered agents orchestrated via ADK-style patterns, Gemini 2.5 Flash Image for parallel generation, Gemini TTS for voiceover, web search grounding for market research, Cloud Run deployment. |
| Demo & Presentation (30%) | "Watch the same product commercial rendered in Naruto style, Shinchan style, and cinematic realism — simultaneously generated, all grounded in real market research." Instant wow factor. |

---

## 2. Current State Analysis

### Existing Codebase Audit

The current `gemini-content-factory` is a Vite + React + TypeScript application built for Google AI Studio. Here's what exists:

#### Files & Their Roles

| File | Purpose | Lines | Status |
|---|---|---|---|
| `App.tsx` | Main UI: topic input, storyboard grid, theater mode, video export | ~350 | Functional but linear |
| `geminiService.ts` | API wrapper: blueprint generation, image gen, TTS | ~120 | Solid foundation |
| `types.ts` | TypeScript interfaces: Scene, Blueprint, TokenUsage | ~50 | Needs extension |
| `index.html` | Entry point with Tailwind CDN + import maps | ~40 | Reusable |
| `index.tsx` | React root mount | ~15 | No changes needed |
| `vite.config.ts` | Vite config with API key injection | ~20 | No changes needed |
| `metadata.json` | AI Studio app metadata | ~10 | Update name/description |

#### Current Pipeline (Linear, Single-Flow)

```
User Input (topic text)
    ↓
Gemini 3 Pro → Blueprint JSON (title, scenes[])
    ↓
FOR EACH scene (sequential):
    ├── Gemini 2.5 Flash Image → scene image (base64)
    └── Gemini 2.5 Flash TTS → scene audio (PCM)
    ↓
Storyboard UI → Theater Playback → WebM Export
```

#### What Works Well (Keep)

- Token usage tracking dashboard (director/painter/voice metrics)
- Theater mode with scene progression and audio sync
- Video export with canvas compositing and subtitle burn-in
- Error handling with retry logic and exponential backoff
- Glass morphism UI design system
- Scene-level retry capability

#### What's Missing (Build)

- No research/grounding — scripts are purely generated from imagination
- No style personalization — one style per run
- No parallel generation — everything sequential
- No interactivity beyond "type topic, click generate"
- No agent orchestration — it's a single monolithic pipeline
- No user preference capture (audience, style, tone)
- No comparison/selection UI for multiple outputs

---

## 3. Gap Analysis: Current vs. Hackathon Requirements

### Mandatory Requirements Check

| Requirement | Current State | Action Needed |
|---|---|---|
| Must use Gemini model | ✅ Gemini 3 Pro + 2.5 Flash Image + TTS | No change |
| Must use Google GenAI SDK | ✅ `@google/genai` | No change |
| Must use Google Cloud service | ⚠️ Uses Gemini API only | Add web search grounding (counts as Cloud service) |
| Must be hosted on Google Cloud | ❌ Local dev only | Deploy to Cloud Run (or document deployment path) |
| Must go beyond text-in/text-out | ⚠️ Text input → visual output | Add preference selectors, interactive comparison |
| Multimodal output | ✅ Image + Audio + Text | Enhanced with parallel variants |

### Prohibited Patterns Check

| Prohibited | Our Status | Safe? |
|---|---|---|
| Basic RAG app | Not a RAG app | ✅ |
| Basic image analyzer | We generate, not analyze | ✅ |
| Standard education chatbot | Not a chatbot | ✅ |
| Text-in/Text-out only | Multi-modal input (selectors) + multi-modal output | ✅ |
| AI Medical/Mental Health | Commercial video tool | ✅ |

---

## 4. Product Vision & Value Proposition

### The Problem

Creating product commercials today requires:
1. **Market research** (hours of manual work)
2. **Creative scripting** (expensive copywriters)
3. **Visual production** (design teams, animation studios)
4. **Audience testing** (A/B tests across demographics)

Small businesses, indie creators, and startups can't afford this. Even with AI tools, you get ONE output and hope it resonates.

### The Solution: AdForge

> "Tell us your product. We'll research the market, write the script, and generate your commercial in 3 different visual styles — all in under 60 seconds."

AdForge is the **first AI system that generates parallel commercial variants** personalized to different audience aesthetics, all grounded in real market intelligence.

### The "Aha" Moment (Demo Hook)

"I typed 'wireless earbuds for Gen Z gamers.' AdForge researched the competitive landscape, identified key selling angles, wrote a script, and generated the same commercial in **Naruto anime style, Shinchan cartoon style, and cinematic 8K realism** — all at once. Now I can see which resonates with my audience before spending a dollar on production."

---

## 5. Target Users & Use Cases

### Primary Users

1. **Small Business Owners** — Need product commercials but can't afford agencies
2. **Social Media Marketers** — Need rapid content in multiple styles for different platforms
3. **Indie Game/App Developers** — Need trailer-style commercials with style variety
4. **Content Creators** — Need visually diverse content for audience testing

### Core Use Cases

| Use Case | Flow |
|---|---|
| "Create a commercial for my new coffee brand" | Input product → Research → Script → 3 style variants |
| "I want a Naruto-style ad for my sneaker drop" | Input product + select style → Research → Targeted script → Styled output |
| "Compare how my SaaS product looks in different visual styles" | Input product → Auto-research → Script → Parallel generation → Side-by-side comparison |

---

## 6. Core Feature Requirements

### P0: Must-Have (Hackathon MVP)

| ID | Feature | Description | Agent Responsible |
|---|---|---|---|
| F1 | Smart Input Panel | Product name/URL + audience selector + style picker (multi-select for parallel gen) | Frontend |
| F2 | Market Research | Web search to gather competitor data, market positioning, target audience insights | Market Research Agent |
| F3 | Product Analysis | Analyze the product's unique selling points, features, and positioning | Product Research Agent |
| F4 | Data-Grounded Scripting | Generate commercial script using research findings | Scripting Agent |
| F5 | Parallel Style Generation | Generate 2-3 complete storyboards in different visual styles simultaneously | Scene Director Agent |
| F6 | Comparison View | Side-by-side display of style variants with synchronized playback | Frontend |
| F7 | Scene-Level Mix & Match | Select favorite scenes from different style variants to create a hybrid | Frontend |
| F8 | Token Usage Dashboard | Track usage across all agents (existing, extend) | Frontend |

### P1: Should-Have (If Time Permits)

| ID | Feature | Description |
|---|---|---|
| F9 | Voice Style Variants | Different TTS voice/emotion per style (energetic for anime, calm for cinematic) |
| F10 | Export Selected Variant | Download the chosen style variant as WebM |
| F11 | Research Summary Panel | Display market research findings in a collapsible panel |
| F12 | Cloud Run Deployment | One-click deploy script |

### P2: Nice-to-Have (Post-Hackathon)

| ID | Feature | Description |
|---|---|---|
| F13 | Live Voice Input | Describe product via microphone (Gemini Live API) |
| F14 | A/B Testing Analytics | Track which style variants users prefer |
| F15 | Brand Kit Upload | Upload logo/colors for brand consistency |

---

## 7. Multi-Agent Architecture

### Agent Topology

```
┌─────────────────────────────────────────────────────────┐
│                    ORCHESTRATOR                          │
│              (Sequential → Parallel Fan-out)             │
│                                                         │
│  Phase 1: Research (Sequential)                         │
│  ┌─────────────────┐    ┌──────────────────────┐        │
│  │ Market Research  │───▶│ Product Research      │        │
│  │ Agent            │    │ Agent                 │        │
│  │                  │    │                       │        │
│  │ • Web search     │    │ • Feature extraction  │        │
│  │ • Competitor scan │    │ • USP identification  │        │
│  │ • Audience data   │    │ • Positioning angle   │        │
│  └─────────────────┘    └──────────┬───────────┘        │
│                                    │                    │
│  Phase 2: Scripting (Sequential)   │                    │
│  ┌─────────────────────────────────▼──────────┐         │
│  │            Scripting Agent                  │         │
│  │                                             │         │
│  │ • Receives: research brief + user prefs     │         │
│  │ • Outputs: commercial script (JSON)         │         │
│  │ • Style-agnostic narration text             │         │
│  │ • Scene breakdowns with emotion tags        │         │
│  └──────────────────┬──────────────────────────┘         │
│                     │                                   │
│  Phase 3: Style Generation (PARALLEL FAN-OUT)           │
│  ┌──────────────────▼──────────────────────────┐        │
│  │         Scene Director Agent                 │        │
│  │                                              │        │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐      │        │
│  │  │ Style A │  │ Style B │  │ Style C │      │        │
│  │  │ (Naruto)│  │(Shinchan│  │(Cinema) │      │        │
│  │  │         │  │         │  │         │      │        │
│  │  │ Prompt  │  │ Prompt  │  │ Prompt  │      │        │
│  │  │ Adapt + │  │ Adapt + │  │ Adapt + │      │        │
│  │  │ ImgGen  │  │ ImgGen  │  │ ImgGen  │      │        │
│  │  │ + TTS   │  │ + TTS   │  │ + TTS   │      │        │
│  │  └─────────┘  └─────────┘  └─────────┘      │        │
│  └──────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────┘
```

### Why This Architecture Wins Points

1. **Multi-agent** — 4 distinct agents with clear responsibilities (Technical: 30%)
2. **Fan-out parallelism** — Styles generated concurrently via `Promise.all` (Innovation: 40%)
3. **Grounded in real data** — Web search for market research prevents hallucination (Technical: 30%)
4. **Clean separation** — Each agent is independently testable and replaceable

---

## 8. Parallel Style Pipeline (The Differentiator)

### Pre-Built Style Profiles

Each style profile defines a complete visual and tonal identity:

```typescript
interface StyleProfile {
  id: string;
  name: string;
  displayName: string;
  emoji: string;
  imageStyleToken: string;      // Injected into every image prompt
  voiceConfig: {
    voiceName: string;          // Gemini TTS voice
    emotion: string;            // Default emotion override
    paceModifier: string;       // "fast" | "normal" | "slow"
  };
  colorPalette: string[];       // For UI theming of this variant
  description: string;          // Shown in style picker
}
```

### Style Library (Launch Set)

| Style ID | Name | Image Style Token | Voice | Target Audience |
|---|---|---|---|---|
| `anime-shonen` | Naruto / Shōnen Anime | "Dynamic shōnen anime style, bold outlines, speed lines, dramatic lighting, vibrant saturated colors, manga-inspired composition" | Kore (energetic) | Gen Z, gamers, anime fans |
| `cartoon-comedy` | Shinchan / Comedy Cartoon | "Colorful children's cartoon style, rounded characters, exaggerated expressions, flat bright colors, playful composition, Crayon Shin-chan inspired" | Puck (playful) | Families, casual audiences |
| `cinematic-real` | Cinematic Realism | "Photorealistic 8K, cinematic lighting, shallow depth of field, dramatic color grading, film grain, anamorphic lens flare, commercial photography" | Charon (serious) | Premium/luxury positioning |
| `retro-pixel` | Retro Pixel Art | "16-bit pixel art style, retro gaming aesthetic, limited color palette, dithering effects, CRT scanline overlay, nostalgic 90s feel" | Kore (upbeat) | Indie, gaming, nostalgia |
| `watercolor-soft` | Storybook Watercolor | "Soft watercolor illustration, gentle brushstrokes, pastel palette, hand-painted texture, children's book art, dreamy atmosphere" | Vale (calm) | Wellness, artisan, organic brands |
| `pop-art` | Pop Art / Andy Warhol | "Bold pop art style, Ben-Day dots, primary colors, thick black outlines, comic book halftone, Andy Warhol inspired, high contrast" | Aoede (bold) | Fashion, streetwear, youth brands |

### Parallel Generation Logic

```
Script (N scenes) × Selected Styles (2-3) = Parallel Image+Audio Jobs

Example: 5 scenes × 3 styles = 15 image jobs + 15 audio jobs
                                 (fired as Promise.all)
                                 
Progressive loading: Each completed job updates its cell in the grid immediately
```

### Why This Matters for Judges

- No other team will generate the **same content in multiple visual styles simultaneously**
- The comparison view is an **instant visual spectacle** for demos
- It demonstrates **advanced prompt engineering** (style tokens injected systematically)
- It shows **real parallel orchestration**, not sequential processing

---

## 9. Detailed Agent Specifications

### Agent 1: Market Research Agent

**Model:** `gemini-2.5-flash` (fast, with web search grounding)

**Input:**
```json
{
  "product_name": "AirPods Max Gen 3",
  "product_category": "wireless headphones",
  "target_audience": "Gen Z gamers"
}
```

**System Prompt:**
```
You are a market research analyst. Given a product, research:
1. Top 3 competitors and their positioning
2. Target audience demographics and psychographics  
3. Key market trends in this category
4. Common pain points customers mention
5. Price range expectations

Output a JSON research brief. Be specific with data points.
Do NOT hallucinate statistics — use web search to ground every claim.
```

**Output Schema:**
```typescript
interface MarketResearch {
  competitors: Array<{
    name: string;
    positioning: string;
    price_range: string;
    strengths: string[];
    weaknesses: string[];
  }>;
  target_audience: {
    demographics: string;
    psychographics: string;
    pain_points: string[];
    purchase_motivations: string[];
  };
  market_trends: string[];
  recommended_angles: string[];
}
```

**Tools:** Google Search grounding (via Gemini's built-in web search)

---

### Agent 2: Product Research Agent

**Model:** `gemini-2.5-flash`

**Input:** Market research brief + product name/description

**System Prompt:**
```
You are a product strategist. Given market research and a product:
1. Identify the product's unique selling propositions (USPs)
2. Determine the strongest competitive advantages
3. Suggest the emotional hook for the commercial
4. Define the key message (one sentence)
5. List visual elements that should appear in the commercial

Output a JSON product brief that a scriptwriter can use directly.
```

**Output Schema:**
```typescript
interface ProductBrief {
  product_name: string;
  tagline: string;
  key_message: string;
  usps: string[];
  emotional_hook: string;
  visual_must_haves: string[];
  tone: "exciting" | "premium" | "playful" | "inspiring" | "urgent";
  call_to_action: string;
}
```

---

### Agent 3: Scripting Agent

**Model:** `gemini-3-pro-preview` (complex reasoning for creative writing)

**Input:** Market research brief + product brief + user preferences

**System Prompt:**
```
You are a world-class commercial scriptwriter. Given research data and a product brief, write a 30-60 second commercial script.

RULES:
1. The script must be STYLE-AGNOSTIC — do not reference any visual style
2. Write narration_text as spoken words (will be TTS'd)
3. Write visual_description as what should be SHOWN (will generate images)
4. Keep each scene to 1-3 sentences of narration (5-12 seconds)
5. Include emotional pacing: hook → problem → solution → wow → CTA
6. Reference real data from the research to ground claims
7. Total: 4-6 scenes

Output JSON following the exact schema provided.
```

**Output Schema:**
```typescript
interface CommercialScript {
  title: string;
  total_duration_seconds: number;
  scenes: Array<{
    scene_id: number;
    narration_text: string;
    visual_description: string;  // Style-agnostic scene description
    emotion: "excited" | "serious" | "playful" | "dramatic" | "calm" | "urgent";
    duration_seconds: number;
    scene_type: "hook" | "problem" | "solution" | "feature" | "social_proof" | "cta";
  }>;
}
```

---

### Agent 4: Scene Director Agent (Style Renderer)

**Model:** `gemini-2.5-flash-image` (for image generation)

This is NOT a single agent — it's a **fan-out executor** that takes the style-agnostic script and renders it in each selected style profile.

**Per-Style Processing:**

```
For each style in selected_styles:
  For each scene in script.scenes:
    1. Compose image prompt = scene.visual_description + style.imageStyleToken
    2. Generate image via Gemini 2.5 Flash Image (aspect_ratio: 16:9)
    3. Generate audio via Gemini TTS (voice: style.voiceConfig)
    4. Stream result to frontend immediately (progressive loading)
```

**Image Prompt Composition Template:**
```
"${scene.visual_description}. 
Art style: ${style.imageStyleToken}. 
Mood: ${scene.emotion}. 
Aspect ratio: 16:9, high detail, professional quality."
```

---

## 10. Frontend Interactive UX Requirements

### Screen 1: Smart Input Panel (Replaces Simple Text Input)

```
┌─────────────────────────────────────────────────────┐
│  🎬 AdForge — AI Commercial Factory                │
│                                                     │
│  What's your product?                               │
│  ┌─────────────────────────────────────────────┐    │
│  │ Wireless gaming earbuds with noise cancel.. │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  Who's your audience?                               │
│  [Gen Z Gamers] [Millennials] [Parents] [Premium]   │
│  [Students] [Fitness] [Business] [Custom...]        │
│                                                     │
│  Pick 2-3 visual styles:                            │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐       │
│  │🗡️ Anime│ │🖍️ Toon │ │🎬 Cine │ │👾 Pixel│       │
│  │Shōnen  │ │Comedy  │ │Realism │ │Retro   │       │
│  │ [✓]    │ │ [✓]    │ │ [✓]    │ │ [ ]    │       │
│  └────────┘ └────────┘ └────────┘ └────────┘       │
│  ┌────────┐ ┌────────┐                              │
│  │🎨 Water│ │💥 Pop  │                              │
│  │color   │ │Art     │                              │
│  │ [ ]    │ │ [ ]    │                              │
│  └────────┘ └────────┘                              │
│                                                     │
│  [ 🚀 Generate Commercials ]                        │
└─────────────────────────────────────────────────────┘
```

### Screen 2: Agent Progress Dashboard

```
┌─────────────────────────────────────────────────────┐
│  Pipeline Status                                    │
│                                                     │
│  ✅ Market Research    ████████████████████ Done     │
│     Found 3 competitors, 5 market trends            │
│                                                     │
│  ✅ Product Analysis   ████████████████████ Done     │
│     USPs: noise cancel, 40hr battery, RGB           │
│                                                     │
│  ✅ Script Written     ████████████████████ Done     │
│     5 scenes, 45 seconds total                      │
│                                                     │
│  🔄 Generating Styles  ████████░░░░░░░░░░ 60%       │
│     ├── 🗡️ Anime:     ████████████░░░░░░ 4/5       │
│     ├── 🖍️ Cartoon:   ██████████░░░░░░░░ 3/5       │
│     └── 🎬 Cinematic: ████████░░░░░░░░░░ 2/5       │
│                                                     │
│  [Collapse Research Details ▼]                      │
└─────────────────────────────────────────────────────┘
```

### Screen 3: Comparison Grid (The Star Feature)

```
┌─────────────────────────────────────────────────────────────┐
│  Commercial Variants — "GameBuds Pro"                       │
│                                                             │
│  Scene 1: The Hook                                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │  🗡️ ANIME   │ │ 🖍️ CARTOON  │ │ 🎬 CINEMATIC│           │
│  │             │ │             │ │             │           │
│  │  [image]    │ │  [image]    │ │  [image]    │           │
│  │             │ │             │ │  ★ Selected │           │
│  │  ○ Pick     │ │  ○ Pick     │ │  ● Picked   │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                             │
│  Scene 2: The Problem                                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │  🗡️ ANIME   │ │ 🖍️ CARTOON  │ │ 🎬 CINEMATIC│           │
│  │  ● Picked   │ │             │ │             │           │
│  │  [image]    │ │  [image]    │ │  [image]    │           │
│  │             │ │  ○ Pick     │ │  ○ Pick     │           │
│  └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                             │
│  ... (more scenes)                                          │
│                                                             │
│  [▶ Play Anime] [▶ Play Cartoon] [▶ Play Cinema]           │
│  [▶ Play My Mix]  [📥 Export Selected]                      │
└─────────────────────────────────────────────────────────────┘
```

### Key UX Interactions

| Interaction | Behavior |
|---|---|
| Style card click (input) | Toggle selection (min 2, max 3) |
| Scene image hover | Overlay play button for single-scene preview |
| Scene radio button | Select this scene's style for the "My Mix" variant |
| "Play [Style]" | Theater mode with all scenes from that style |
| "Play My Mix" | Theater mode with mix-and-matched scenes |
| Progressive loading | Each image/audio appears immediately when ready, independent of others |
| Research panel toggle | Expandable panel showing market + product research data |

---

## 11. Technical Architecture & System Design

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      FRONTEND (React + Vite)                 │
│                                                              │
│  ┌──────────────┐  ┌─────────────────┐  ┌───────────────┐   │
│  │ Input Panel   │  │ Progress Tracker │  │ Comparison    │   │
│  │ (product,     │  │ (agent status,  │  │ Grid + Theater│   │
│  │  audience,    │  │  streaming      │  │ + Mix & Match │   │
│  │  styles[])    │  │  updates)       │  │ + Export      │   │
│  └──────┬───────┘  └────────▲────────┘  └───────▲───────┘   │
│         │                   │                    │           │
│         └───── API Calls ───┴──── State Updates ─┘           │
│                      │                                       │
└──────────────────────┼───────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────────────────┐
        │     GEMINI SERVICE LAYER (TypeScript)    │
        │                                          │
        │  ┌────────────────────────────────────┐  │
        │  │          Orchestrator               │  │
        │  │  (coordinates agent sequence)       │  │
        │  └──────────┬─────────────────────────┘  │
        │             │                            │
        │  Phase 1:   │  Sequential                │
        │  ┌──────────▼───┐  ┌──────────────────┐  │
        │  │ Market Research│─▶│ Product Research │  │
        │  │ (gemini-2.5-  │  │ (gemini-2.5-     │  │
        │  │  flash + web  │  │  flash)           │  │
        │  │  search)      │  │                   │  │
        │  └──────────────┘  └────────┬──────────┘  │
        │                             │             │
        │  Phase 2:                   │ Sequential  │
        │  ┌──────────────────────────▼──────────┐  │
        │  │        Scripting Agent               │  │
        │  │ (gemini-3-pro-preview)               │  │
        │  └──────────────────┬──────────────────┘  │
        │                     │                     │
        │  Phase 3:           │ PARALLEL FAN-OUT    │
        │  ┌──────────────────▼──────────────────┐  │
        │  │      Scene Director (per style)      │  │
        │  │                                      │  │
        │  │  Style A ──┐                         │  │
        │  │  Style B ──┼── Promise.all ──▶ Grid  │  │
        │  │  Style C ──┘                         │  │
        │  │                                      │  │
        │  │  Per style, per scene:               │  │
        │  │  ├── Image: gemini-2.5-flash-image   │  │
        │  │  └── Audio: gemini-2.5-flash-tts     │  │
        │  └──────────────────────────────────────┘  │
        │                                            │
        └────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 19 + TypeScript + Tailwind CSS | Existing, fast iteration |
| Build | Vite 6 | Existing, HMR for rapid dev |
| AI Models | Gemini 3 Pro (script), 2.5 Flash (research), 2.5 Flash Image (visuals), 2.5 Flash TTS (audio) | Required by hackathon |
| SDK | `@google/genai` | Required by hackathon |
| Web Search | Gemini built-in Google Search grounding | Market research grounding |
| Deployment | Google Cloud Run (or AI Studio hosted) | Required by hackathon |

---

## 12. Data Flow & Sequence Diagrams

### Complete Pipeline Sequence

```
User                    Orchestrator       MarketAgent    ProductAgent    ScriptAgent    SceneDirector
 │                           │                 │              │              │              │
 │── input (product,         │                 │              │              │              │
 │   audience, styles[])────▶│                 │              │              │              │
 │                           │                 │              │              │              │
 │                           │── research ────▶│              │              │              │
 │◀── status: researching ───│                 │              │              │              │
 │                           │◀── brief ───────│              │              │              │
 │                           │                 │              │              │              │
 │                           │── analyze ──────────────────▶│              │              │
 │◀── status: analyzing ────│                 │              │              │              │
 │                           │◀── product brief ─────────────│              │              │
 │                           │                 │              │              │              │
 │                           │── write script ──────────────────────────▶│              │
 │◀── status: scripting ────│                 │              │              │              │
 │                           │◀── script JSON ──────────────────────────│              │
 │◀── script received ──────│                 │              │              │              │
 │                           │                 │              │              │              │
 │                           │── generate(style_a, script) ──────────────────────────▶│
 │                           │── generate(style_b, script) ──────────────────────────▶│
 │                           │── generate(style_c, script) ──────────────────────────▶│
 │                           │                 │              │              │              │
 │◀── scene[0][style_a] img+audio ───────────────────────────────────────────────────│
 │◀── scene[1][style_b] img+audio ───────────────────────────────────────────────────│
 │◀── scene[0][style_c] img+audio ───────────────────────────────────────────────────│
 │    ... (progressive, unordered) ...                                                │
 │◀── all complete ──────────│                 │              │              │              │
```

### State Machine

```
IDLE → RESEARCHING → ANALYZING → SCRIPTING → GENERATING_STYLES → READY → THEATER
                                                    │
                                                    └── (progressive updates per cell)
```

---

## 13. API Integration Map

### API Calls Per Pipeline Run

| Agent | Model | API Method | Calls Per Run | Est. Latency |
|---|---|---|---|---|
| Market Research | gemini-2.5-flash | generateContent (with search grounding) | 1 | 3-5s |
| Product Research | gemini-2.5-flash | generateContent | 1 | 2-3s |
| Scripting | gemini-3-pro-preview | generateContent (JSON mode) | 1 | 3-5s |
| Scene Director (images) | gemini-2.5-flash-image | generateContent (IMAGE modality) | scenes × styles (e.g., 5×3=15) | 2-3s each, parallel |
| Scene Director (audio) | gemini-2.5-flash-preview-tts | generateContent (AUDIO modality) | scenes × styles (e.g., 5×3=15) | 1-2s each, parallel |

**Total estimated time (5 scenes × 3 styles):**
- Sequential research+script: ~10-13s
- Parallel image+audio generation: ~3-5s (bottleneck = slowest single image)
- **Total: ~15-18 seconds** (vs. 60+ seconds if sequential)

### Gemini Search Grounding Setup

```typescript
// Market Research Agent uses Google Search grounding
const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: `Research the market for ${productName} targeting ${audience}...`,
  config: {
    tools: [{ googleSearch: {} }],  // Enables grounding
    responseMimeType: "application/json",
    responseSchema: marketResearchSchema
  }
});
```

---

## 14. File Structure & Codebase Plan

### Modified/New Files

```
gemini-content-factory/
├── index.html              (minor: update title)
├── index.tsx               (no change)
├── vite.config.ts          (no change)
├── package.json            (no change — same deps)
├── tsconfig.json           (no change)
│
├── types.ts                (MAJOR REWRITE — new interfaces)
├── App.tsx                 (MAJOR REWRITE — new UI flow)
├── geminiService.ts        (MAJOR REWRITE — multi-agent orchestrator)
│
├── styles.ts               (NEW — style profile definitions)
├── components/             (NEW — extracted components)
│   ├── InputPanel.tsx      (NEW — smart input with style picker)
│   ├── AgentProgress.tsx   (NEW — pipeline status dashboard)
│   ├── ComparisonGrid.tsx  (NEW — side-by-side style comparison)
│   ├── SceneCard.tsx       (NEW — individual scene with pick action)
│   ├── TheaterMode.tsx     (EXTRACTED from App.tsx — theater playback)
│   ├── ResearchPanel.tsx   (NEW — collapsible research findings)
│   └── UsageMetrics.tsx    (EXTRACTED from App.tsx — token dashboard)
│
└── metadata.json           (update name + description)
```

### Key Type Definitions (types.ts rewrite)

```typescript
// --- Style System ---
export interface StyleProfile {
  id: string;
  name: string;
  emoji: string;
  imageStyleToken: string;
  voiceConfig: { voiceName: string; defaultEmotion: string };
  colorAccent: string;
  description: string;
}

// --- Agent Outputs ---
export interface MarketResearch {
  competitors: Array<{ name: string; positioning: string; strengths: string[] }>;
  target_audience: { demographics: string; pain_points: string[]; motivations: string[] };
  market_trends: string[];
  recommended_angles: string[];
}

export interface ProductBrief {
  product_name: string;
  tagline: string;
  key_message: string;
  usps: string[];
  emotional_hook: string;
  visual_must_haves: string[];
  tone: string;
  call_to_action: string;
}

export interface CommercialScript {
  title: string;
  total_duration_seconds: number;
  scenes: ScriptScene[];
}

export interface ScriptScene {
  scene_id: number;
  narration_text: string;
  visual_description: string;
  emotion: string;
  duration_seconds: number;
  scene_type: string;
}

// --- Generated Assets ---
export interface GeneratedScene {
  sceneId: number;
  styleId: string;
  imageUrl?: string;
  audioData?: Uint8Array;
  status: 'idle' | 'loading' | 'ready' | 'error';
}

// --- Pipeline State ---
export interface PipelineState {
  status: PipelineStatus;
  marketResearch: MarketResearch | null;
  productBrief: ProductBrief | null;
  script: CommercialScript | null;
  styleVariants: Map<string, GeneratedScene[]>;  // styleId -> scenes
  selectedScenes: Map<number, string>;  // sceneId -> chosen styleId (for mix)
  usage: ModelUsage;
}

export enum PipelineStatus {
  IDLE = 'IDLE',
  RESEARCHING = 'RESEARCHING',
  ANALYZING = 'ANALYZING',
  SCRIPTING = 'SCRIPTING',
  GENERATING_STYLES = 'GENERATING_STYLES',
  READY = 'READY',
  THEATER = 'THEATER'
}

export interface ModelUsage {
  marketResearch: TokenUsage;
  productResearch: TokenUsage;
  scripting: TokenUsage;
  imaging: TokenUsage;
  voice: TokenUsage;
}
```

---

## 15. Implementation Sprint Plan

### Task Breakdown for 2-Hour Hackathon

#### Hour 1 (0:00 - 1:00): Foundation

| Time | Person 1 (Backend Lead) | Person 2 (Agent Pipeline) | Person 3 (Frontend) | Person 4 (Styles + Demo) |
|---|---|---|---|---|
| 0:00-0:10 | Setup env, test API keys | Define types.ts (new interfaces) | Scaffold InputPanel.tsx component | Define all 6 style profiles in styles.ts |
| 0:10-0:30 | Build Market Research Agent function | Build Product Research Agent function | Build style picker UI (card grid with toggle) | Build AgentProgress.tsx component |
| 0:30-0:50 | Build Scripting Agent function | Build Scene Director parallel executor | Build ComparisonGrid.tsx skeleton | Write demo script, test style prompts manually |
| 0:50-1:00 | Wire orchestrator: sequential research → script | Test parallel image generation (2 styles × 2 scenes) | Connect InputPanel → orchestrator trigger | Prepare architecture diagram |

#### Hour 2 (1:00 - 2:00): Integration & Polish

| Time | Person 1 | Person 2 | Person 3 | Person 4 |
|---|---|---|---|---|
| 1:00-1:20 | Integrate all agents into single orchestrator flow | Add progressive state updates (each image updates grid) | Wire ComparisonGrid to display progressive results | Test full flow end-to-end with one product |
| 1:20-1:40 | Add scene mix-and-match state logic | Optimize: increase parallelism, add retry | Add "Pick" radio buttons per scene, "Play My Mix" | Record backup demo video |
| 1:40-1:50 | Bug fixes, error handling | Token usage tracking across all agents | Polish UI: dark theme, animations, loading states | Final deployment / screenshots |
| 1:50-2:00 | Final rehearsal | Final rehearsal | Final rehearsal | Final rehearsal |

### Critical Path

The minimum viable demo requires:
1. ✅ Types defined (10 min)
2. ✅ At least 1 research agent working (20 min)
3. ✅ Scripting agent working (20 min)
4. ✅ Parallel image generation for 2+ styles (30 min)
5. ✅ Comparison grid displaying results (20 min)
6. ✅ Theater playback for one style variant (existing code, 10 min)

**Total critical path: ~110 min** (fits in 2 hours with 10 min buffer)

### Fallback Plan

If web search grounding fails → hardcode a research brief for the demo product and note "grounding is configured but API quota limits may apply during demo."

If parallel generation is too slow → Generate 2 styles instead of 3.

If mix-and-match doesn't ship → Just show the comparison grid with "Play [Style]" buttons.

---

## 16. Demo & Judging Alignment

### Demo Script (5-8 minutes)

**[0:00-0:45] The Problem**
> "Every small business needs video ads. But creating one requires market research, copywriting, and design — costing thousands. Even with AI, you get ONE version and hope it works. What if you could get THREE completely different visual styles, all grounded in real market data, in under a minute?"

**[0:45-1:30] Input & Launch**
- Type: "Wireless gaming earbuds with spatial audio and 40-hour battery"
- Select audience: "Gen Z Gamers"
- Pick styles: Anime, Cartoon, Cinematic
- Hit "Generate Commercials"

**[1:30-3:30] Watch the Pipeline**
- Market Research Agent searches the web, finds competitors
- Product Agent identifies USPs and emotional hooks
- Scripting Agent writes the commercial
- Show the comparison grid filling in progressively — anime images appearing alongside cartoon alongside cinematic, all in parallel

**[3:30-5:00] The Wow Moment**
- Click "Play Anime" — full theater mode with anime-style visuals and energetic voice
- Click "Play Cinematic" — same script, completely different mood
- Show mix-and-match: "What if Scene 1 is cinematic but Scene 3 is anime?"
- Play the mix

**[5:00-6:00] Architecture & Tech**
- Show architecture diagram: 4 agents, parallel fan-out
- Mention: Gemini 3 Pro (scripting), 2.5 Flash (research), 2.5 Flash Image (visuals), TTS (audio), Web Search (grounding)
- "5 Google Cloud technologies, 4 agents, 3 styles, 1 click."

**[6:00-6:30] Close**
> "AdForge doesn't just generate ads — it gives you a creative agency in your browser. The future of commercial production is parallel, personalized, and powered by Gemini."

---

## 17. Risk Register & Mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| API rate limits during parallel generation | High | High | Stagger requests by 200ms, reduce to 2 styles if needed |
| Gemini 3 Pro preview model instability | Medium | High | Fallback to gemini-2.5-flash for scripting |
| Web search grounding returns empty results | Medium | Medium | Pre-cache a research brief for demo product |
| Image generation slow (>5s per image) | Medium | Medium | Progressive loading + "generating" skeleton UI |
| API key quota exceeded during demo | Low | Critical | Have backup API key ready, pre-generate demo assets |
| TTS voice mismatch with style mood | Low | Low | Fine-tune emotion parameter per style profile |
| WiFi failure during live demo | Low | Critical | Pre-record backup demo video |

---

## 18. Success Metrics

### Hackathon Success

| Metric | Target |
|---|---|
| Agents functional | 4/4 agents producing valid output |
| Parallel styles | 3 styles generating simultaneously |
| End-to-end time | < 60 seconds for full pipeline |
| Demo clarity | Judges understand the value in < 30 seconds |
| "Wow" reactions | At least 2 visible reactions during comparison reveal |

### Technical Metrics

| Metric | Target |
|---|---|
| Total API calls per run | < 35 (research: 2, script: 1, images: ~15, audio: ~15) |
| Token usage per run | < 50,000 total tokens |
| Image quality | Consistent style across all scenes in a variant |
| Audio sync | < 500ms drift between audio and scene transitions |

---

## 19. Appendix: Prompt Templates

### Market Research Agent Prompt

```
You are a senior market research analyst at a top advertising agency.

TASK: Research the market for "${productName}" targeting "${audience}".

You MUST use web search to ground your findings. Do not hallucinate statistics.

Return a JSON object with this exact structure:
{
  "competitors": [
    { "name": "string", "positioning": "string", "strengths": ["string"], "weaknesses": ["string"] }
  ],
  "target_audience": {
    "demographics": "string",
    "pain_points": ["string"],
    "motivations": ["string"]
  },
  "market_trends": ["string"],
  "recommended_angles": ["string (each is a potential ad angle)"]
}

Be specific. Use real brand names. Cite real trends. Maximum 3 competitors, 5 trends, 3 angles.
```

### Scripting Agent Prompt

```
You are an award-winning commercial scriptwriter. 

CONTEXT:
- Product: ${productBrief.product_name}
- Tagline: ${productBrief.tagline}
- Key Message: ${productBrief.key_message}
- USPs: ${productBrief.usps.join(', ')}
- Emotional Hook: ${productBrief.emotional_hook}
- Tone: ${productBrief.tone}
- Target Audience: ${marketResearch.target_audience.demographics}
- Competitor Weaknesses: ${marketResearch.competitors.map(c => c.weaknesses).flat().join(', ')}

TASK: Write a 30-45 second commercial script with 4-6 scenes.

RULES:
1. DO NOT reference any visual style (no "anime", "cartoon", etc.)
2. narration_text = exact words the voiceover artist will say
3. visual_description = what should be SHOWN on screen (people, products, settings, actions)
4. Follow this emotional arc: hook (grab attention) → problem → solution → feature showcase → call to action
5. Each scene = 5-10 seconds of narration
6. Ground claims in the research data provided

Return JSON:
{
  "title": "string",
  "total_duration_seconds": number,
  "scenes": [
    {
      "scene_id": number,
      "narration_text": "string",
      "visual_description": "string",
      "emotion": "excited|serious|playful|dramatic|calm|urgent",
      "duration_seconds": number,
      "scene_type": "hook|problem|solution|feature|social_proof|cta"
    }
  ]
}
```

### Image Prompt Composition

```
"${scene.visual_description}. 

Art style: ${selectedStyle.imageStyleToken}. 
Mood: ${scene.emotion}. 
Commercial product photography integrated naturally. 
16:9 aspect ratio, ultra-high detail, professional advertising quality.
No text or watermarks."
```

---

## Summary: Why AdForge Wins

| Advantage | Details |
|---|---|
| **Novel concept** | No existing tool generates the same commercial in multiple visual styles simultaneously |
| **Grounded, not hallucinated** | Web search ensures market research is real |
| **Multi-agent orchestration** | 4 agents with clear roles, proper sequential→parallel topology |
| **Technical depth** | 5+ Google technologies (Gemini 3 Pro, 2.5 Flash, Flash Image, TTS, Search Grounding) |
| **Interactive UX** | Style picker, progressive loading, comparison grid, mix-and-match |
| **Demo-ready** | The comparison reveal IS the demo — no explanation needed |
| **Emotional impact** | "Same product, three completely different worlds" is visceral and memorable |
| **Built on existing code** | Not starting from scratch — leveraging a proven pipeline |

---

*This PRD is the complete blueprint. Every function, every component, every prompt is specified. Ship it.*
