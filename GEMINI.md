---
description: Moonlight project architecture, Docker/Git conventions, hardware constraints, and collaboration guardrails.
---

# Moonlight Workspace Guidelines

## 1. Collaboration & Planning
- The user does not write backend or frontend code manually; explain architectural, Docker, and Git steps concisely in plain English.
- Ask for confirmation before downloading new packages/images or starting a new implementation phase.

## 2. Maximize Reuse & Minimize Tokens
- Prefer off-the-shelf Docker containers (`Home Assistant`, `go2rtc`, `Immich`) and mature UI libraries (`shadcn/ui`, `Tailwind CSS`, `Schedule-X` / `FullCalendar`, `lucide-react`, `canvas-confetti`, `react-snowfall`) instead of writing custom boilerplate from scratch.
- Build the frontend inside Docker (`node:22-alpine` → `nginx:alpine`) so Node.js is not required on the host PC.

## 3. Architecture, Docker & Git Separation
- **Stack:** `moonlight-web` (React + TypeScript + Vite + Nginx) and `moonlight-api` (Python FastAPI + SQLite), orchestrated via `docker-compose.yml` at the repo root.
- **Repo Layout:** Keep `web/src/` and `api/app/` free of Docker logic; place `Dockerfile`s beside each service.
- **Secrets & Runtime Data:** Never commit `.env`, `data/`, `photos/`, or `*.db` files (keep them in `.gitignore` and mount them as Docker volumes).

## 4. Host Hardware Constraints
- **Host:** Ubuntu Linux, Intel Core i5-7267U (4 cores), 7.1 GiB RAM, integrated Intel Iris Plus 650 (no dedicated GPU).
- Do **not** propose heavy local LLMs (e.g., Ollama 7B+) or always-on `immich-machine-learning`.
- For future 2-way wake-word voice timers, target lightweight CPU-friendly tools (`openWakeWord` + `faster-whisper` `tiny.en`/`base.en` + `Piper` TTS).

## 5. Product & Phasing Scope
- **Responsive UI:** Must work cleanly on phone, iPad, desktop browser, and wall tablets in both portrait and landscape orientations.
- **Phase 1 MVP:** Google Calendar (larger **Today** view + consolidated event-based **Rest of the Week** view), Weather, standalone local Grocery/To-Do lists, local `./photos` screensaver, and Christmas theme + Digital Elf on the Shelf.
- **Deferred Phases:** Daily family checklists & star rewards (separate follow-up specs), multi-vendor cameras (`UniFi`, `Nest`, `Nanit`), and 2-way wake-word voice timers.
