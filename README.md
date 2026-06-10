# 🎬 Documentary AI Studio

> Generate full cinematic AI documentaries from a single theme — script, images, narration, music & MP4 fully automated.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwind-css)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)](https://nodejs.org)

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 📝 Script Generation | GPT-4o / Gemini / Claude — full screenplay with Hook, Intro, Development, Climax, Conclusion |
| 🎬 Scene Division | Automatic breakdown into 10–50 cinematic scenes |
| 🖼️ Image Generation | DALL-E 3 / FLUX / SDXL batch generation with cinematic prompts |
| 🎙️ Narration | OpenAI TTS / ElevenLabs / Edge TTS voice synthesis |
| 🎵 Music | Suspense / Thriller / Documentary / Epic auto-selected soundtrack |
| 🎥 Animation | Zoom, Pan, Parallax, Camera Push, Orbit motion effects |
| ✂️ Auto Editing | FFmpeg assembly with transitions, fades, glitch effects |
| 📦 Export | MP4 1080p / 4K / Vertical 9:16 / Square 1:1 + ZIP of all assets |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- OpenAI API Key
- (Optional) ElevenLabs, FLUX/fal.ai, Supabase, Redis

### 1. Clone & Install

```bash
git clone https://github.com/popovidismarcoantonionista-lang/documentary-ai-studio.git
cd documentary-ai-studio

# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install
```

### 2. Configure Environment

```bash
# backend/.env
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=elevenlabs_...
FLUX_API_KEY=...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJ...
REDIS_URL=redis://localhost:6379
PORT=3001

# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend && npm start

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🏗️ Architecture

```
documentary-ai-studio/
├── frontend/          # Next.js 16 + TypeScript + TailwindCSS + shadcn/ui
│   ├── app/           # App router pages
│   ├── components/    # Studio UI components
│   └── lib/           # Store (Zustand), API client, types
│
└── backend/           # Node.js Express API
    └── src/
        ├── routes/    # API endpoints
        ├── services/  # Script, Scene, Image, Narration, Music, Video services
        └── workers/   # BullMQ queue workers
```

## 🎬 Generation Pipeline

```
Theme Input
    ↓
📝 Script (GPT-4o)
    ↓
🎬 Scenes (auto-divided)
    ↓
🖼️ Images (DALL-E 3 / FLUX)
    ↓
🎥 Animation (motion effects)
    ↓
🎙️ Narration (TTS)
    ↓
🎵 Music (auto-sync)
    ↓
✂️ Editing (FFmpeg)
    ↓
📦 MP4 Final + ZIP
```

## 🛠️ Tech Stack

**Frontend:** Next.js 16, TypeScript, TailwindCSS, shadcn/ui, Framer Motion, Zustand

**Backend:** Node.js, Express, BullMQ, Redis

**AI:** OpenAI GPT-4o, DALL-E 3, FLUX, Stable Diffusion XL

**Video:** FFmpeg, Wan 2.2, LTX Video

**TTS:** OpenAI TTS, ElevenLabs, Edge TTS, Kokoro

**Storage:** Supabase / Cloudflare R2

## 📄 License

MIT — built with ❤️ by Documentary AI Studio
