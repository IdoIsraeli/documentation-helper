---
version: 1
slug: "frontend-src-app-tsx"
primary_target: "frontEnd/src/App.tsx"
related_targets: []
---

# Chat screen

- **Scope:** the single chat screen in `frontEnd/` (replaces the Vite starter). One thread + New chat (Undo), persisted to localStorage.
- **Mode:** Operate.
- **Audience/job:** solo developer beside VS Code (narrow) or full tab; ask → verify sources → follow up → back to code.
- **Proof:** every answer shows its source pages; `covered: false` answers are marked "Not covered in the docs".
- **API:** `POST /api/chat {message, history}` → `{answer, covered, sources:[{url, snippet}]}`.
- **Open decisions:** streaming (not now).

## Direction contract

**THESIS:** A dark coding console for asking the docs, where provenance is the loudest thing on screen. It refuses the centred chat-bubble column with source chips tucked under the answer.

**OWN-WORLD:** Graphite ground #0F1115, panel #14161B, elevated #1D2027, one-pixel seams #2A2E37, no shadows. Syntax accents doing single jobs: lime #C6F432 primary action and selection, cyan #3FD8FF code/functions, pink #FF4FA3 keywords, amber #FFB23E in-progress and not-covered, red #FF5A5F errors only. Geist for UI, Geist Mono for code, figures and import lines; panel headers in small tracked caps.

**STORY:** The visitor types a question, watches one status line change in place (Searching docs → Reading pages → Writing), reads the answer, sees its pages in the Sources panel as import lines, opens one in the real docs, and asks a follow-up.

**FIRST VIEWPORT:** 52px header (mark, guide words "in view Q1–Q2", New chat isolated right). Body: thread column (760px measure, focused turn lifted, others dimmed) beside a 400px Sources panel; composer docked bottom of the thread with lime Ask. Empty state: three real example questions in the thread area.

**FORM:** Night console (digital-design-canon-dark-first-developer-console), bolder re-roll round 1 leader. seed:e87f7667f6556a5e

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
