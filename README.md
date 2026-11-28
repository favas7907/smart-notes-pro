# LiltNote (Smart Notes Pro)

**Capture thoughts. Find clarity.**

LiltNote (built for the **Smart Notes Pro** assignment) is a full-stack smart notes productivity application built with React, TypeScript, Vite, Tailwind CSS, Express, and the official `@google/genai` Google Gemini SDK. It lets users create, edit, delete, search, filter by tag, pin, sort, preview in Markdown, and export notes—pairing instant browser `localStorage` persistence with genuine server-side Google Gemini AI note enrichment (`summary`, `tags`, and `mood`) and transparent offline local fallback.

## Main Features

- **Server-Side Google Gemini AI Enrichment (`POST /api/notes/enrich`)**:
  - Uses the official `@google/genai` SDK on a Node.js Express backend (`server.ts`) with structured JSON schema output (`responseSchema`).
  - Automatically generates a concise 1–2 sentence **Summary**, 3–5 relevant topic **Tags**, and a **Mood** classification (`Positive`, `Negative`, `Neutral`, `Urgent`, `Creative`, `Reflective`, `Productive`) whenever a note is created or its text is edited.
  - Saves notes immediately to `localStorage` first so user content is never blocked or lost, shows a live *"Generating AI insights..."* status while Gemini runs, and clearly attributes genuine **Gemini AI** metadata vs. **Local fallback** analysis.
  - Includes a compact **AI: On / Off** header toggle with privacy disclosure tooltip and an explicit **Re-enrich with AI** action on non-Gemini notes.
- **Full Note Management (CRUD)**: Create, edit, and safely delete notes via an accessible confirmation dialog, with inline validation preventing empty or whitespace-only entries.
- **Data-Safe `localStorage` Persistence**: Preserves existing user notes across updates with runtime schema validation, corrupted-JSON backup protection, and automatic non-destructive migration from legacy storage keys.
- **Real-Time Case-Insensitive Search & Tag Filtering**: Filters across titles, content, summaries, and tags as you type (`note`, `NOTE`, `Note`, and `NoTe` return identical results), plus clickable `#tag` filters and one-click filter reset.
- **Safe Search Highlighting**: Highlights every visible matching occurrence across titles, Markdown content previews, summaries, and tags using escaped literal matching and safe React elements (never `dangerouslySetInnerHTML`).
- **Pin Priority & Chronological Sorting**: Separates pinned and unpinned notes, sorts each group independently by `createdAt` (**Newest First** or **Oldest First**), and displays pinned notes strictly on top.
- **Lightweight Markdown Editor & Preview**: Write and Preview tabs with Bold, Italic, and Bullet List formatting shortcuts plus `Cmd/Ctrl + Enter` save and `Esc` close shortcuts.
- **Full-Collection Export (TXT & JSON)**: Downloads all saved notes (never just filtered search results) with complete metadata and AI provider attribution in `.txt` or `.json` format.
- **Intentional Light & Dark Modes**: Light mode by default, refined dark slate mode via class-based Tailwind v4 theming, pre-paint theme restoration, and full preference persistence.

## Screenshots

> Add genuine screenshots of your live workspace before final submission:
>
> - `docs/screenshot-light-desktop.png` — Light theme desktop workspace with Gemini AI insights
> - `docs/screenshot-dark-desktop.png` — Dark theme desktop workspace
> - `docs/screenshot-editor-preview.png` — Markdown Write & Preview editor
> - `docs/screenshot-mobile.png` — Responsive mobile view

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 6
- **Backend API**: Node.js + Express (`server.ts`)
- **AI SDK**: `@google/genai` (Google Gemini Developer API, default model `gemini-4-hydrogen` configurable via `GEMINI_MODEL`)
- **Styling**: Tailwind CSS v4 + `@tailwindcss/typography`
- **Markdown Rendering**: `react-markdown`
- **Icons & Motion**: `lucide-react`, `motion`
- **Persistence**: Browser `localStorage`

## Environment Variables & Security

All Gemini API requests execute exclusively on the server (`server.ts`). The API key is never exposed to browser bundles or stored in `localStorage`.

Copy `.env.example` to `.env` for local development or configure server secrets in your hosting environment:

```env
GEMINI_API_KEY=your_server_side_gemini_api_key
GEMINI_MODEL=gemini-4-hydrogen
```

In Google AI Studio Build, `GEMINI_API_KEY` is managed automatically in the **Settings > Secrets** panel. If `GEMINI_API_KEY` is not set or the API is temporarily unreachable, LiltNote automatically falls back to deterministic local rule-based enrichment (`Local fallback`) and allows one-click retry (`Re-enrich with AI`) when available.

## Local Installation & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the full-stack development server on http://localhost:3000
npm run dev

# 3. Type-check with TypeScript
npm run lint

# 4. Build frontend assets for production
npm run build

# 5. Run production server
npm start
```

## VibeCoding Shell vs. Manually Implemented Features

### VibeCoding Foundation
The workspace shell, responsive card grid, header controls, modal dialogs, and dual-theme visual system establish a cohesive, accessible productivity SaaS foundation.

### Manually Implemented Architecture & Features
- **Server-Side Gemini API Endpoint (`server.ts`, `src/utils/aiClient.ts`)**: Express route `POST /api/notes/enrich` using `@google/genai` with `responseSchema`, strict server-side validation, input size limits, per-IP rate limiting, request timeouts, and stale-request cancellation.
- **Search, Tag Filtering & Pin-Priority Sorting (`src/utils/searchAndSort.ts`, `src/hooks/useNotes.ts`)**: Pure, non-mutating derived pipeline separating pinned/unpinned groups, sorting each by `createdAt`, combining pinned first, and filtering across title, content, summary, and tags.
- **Safe Search Highlighting (`src/utils/searchAndSort.ts`, `src/components/common/HighlightedText.tsx`, `src/components/notes/SafeMarkdownPreview.tsx`)**: Regex-escaped literal splitting without stateful global regex bugs, recursively highlighting text nodes inside rendered Markdown previews safely.
- **Deterministic Local Fallback Engine (`src/utils/enrichment.ts`)**: Rule-based summarization, title-weighted stopword-filtered keyword extraction, and whole-word boundary mood classification when offline or when AI is toggled off.
- **Validated Storage & Export (`src/utils/storage.ts`, `src/utils/export.ts`)**: Schema validation, corrupted-JSON backup safety, legacy key migration, and full-collection `.txt`/`.json` downloads.

## Deployment

For full-stack deployment with live Gemini enrichment (Cloud Run, Render, Railway, or Vercel with Node API route):
1. Build the frontend with `npm run build`.
2. Set `GEMINI_API_KEY` (and optional `GEMINI_MODEL`) as server-side environment secrets.
3. Run the server with `npm start` (`node server.ts` or `tsx server.ts`).

## Links

- **Hosted Application**: _Add your deployed URL after hosting_
- **GitHub Repository**: _Add your GitHub repository URL after pushing_

---

`#cl-web-smartnotes`
