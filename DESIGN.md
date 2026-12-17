---
name: docs-helper
description: A dark coding console for asking the LangChain Python docs, where provenance is the loudest thing on screen.
colors:
  ground: "#0f1115"
  panel: "#14161b"
  raised: "#1d2027"
  seam: "#2a2e37"
  seam-strong: "#3a3f4b"
  text: "#e8eaf0"
  text-body: "#d4d7df"
  muted: "#8a90a0"
  lime: "#c6f432"
  lime-hover: "#d4ff52"
  lime-press: "#b2dc26"
  cyan: "#3fd8ff"
  pink: "#ff4fa3"
  amber: "#ffb23e"
  amber-ink: "#ffd9a0"
  red: "#ff5a5f"
  red-ink: "#ffc9ca"
  lavender: "#b9a7ff"
  code-attr: "#c9d1e3"
typography:
  display:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  control:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
  label-caps:
    fontFamily: "'Geist Variable', system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    letterSpacing: "0.1em"
  code:
    fontFamily: "'Geist Mono Variable', ui-monospace, Menlo, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.65
  mono-meta:
    fontFamily: "'Geist Mono Variable', ui-monospace, Menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  mark: "2px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ground}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.lime-hover}"
  button-primary-active:
    backgroundColor: "{colors.lime-press}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "32px"
  button-outline-hover:
    backgroundColor: "{colors.raised}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "28px"
  button-quiet-hover:
    backgroundColor: "{colors.raised}"
  header-bar:
    backgroundColor: "{colors.panel}"
    padding: "0 20px"
    height: "52px"
  turn-focused:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.lg}"
    padding: "20px 24px 24px"
  source-card:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "12px 12px 12px 14px"
  composer-field:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    typography: "{typography.ui}"
    rounded: "{rounded.lg}"
    padding: "8px 8px 8px 16px"
  status-line:
    textColor: "{colors.amber}"
    typography: "{typography.mono-meta}"
    rounded: "{rounded.pill}"
    padding: "4px 12px 4px 10px"
  notice-gap:
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  notice-error:
    textColor: "{colors.red-ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  codeblock:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  example-question:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.ui}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  toast:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "6px 6px 6px 16px"
---

# Design System: docs-helper

## Overview

**Creative North Star: "The Night Console"**

docs-helper is a dark coding console for asking the docs, set to sit beside an editor. The screen is a graphite workbench divided by one-pixel seams, with syntax colours that each do one job. Provenance is the loudest thing on screen. Sources are not chips tucked under an answer. They sit in their own panel, written as Python import lines (`from langchain.agents import create_agent`), so a developer reads them the way they read their own code.

The thread is a reading column, not a chat-bubble stream. Each turn is numbered (Q1, Q2 ...). The turn on the reading line lifts onto a panel surface, and the others dim back. The header tells you which questions are in view. Progress shows as one amber status line that changes in place. Nothing is decorative. Every colour, mono figure and seam marks state, structure or code.

This system rejects the centred chat-bubble column, source chips under the answer, glassy or shadowed cards, gradient accents, and light-mode-first palettes adapted for dark.

**Key Characteristics:**
- Graphite surfaces in three tonal steps (ground, panel, raised), separated by 1px seams, with no shadows anywhere.
- Six syntax accents, each with exactly one job; lime is the only action colour.
- Geist for UI and reading, Geist Mono for code, figures, counters and import lines.
- Panel headers set in small tracked caps (11px, 0.1em).
- Two-pane desktop layout (thread + 400px Sources panel) that collapses to one column with inline sources at 1024px and below.

## Colors

A near-black graphite base with high-chroma syntax accents. Each accent means one thing, so colour is something you read, not decoration.

### Primary
- **Signal Lime** (#c6f432): The only action and selection colour. Used for the Ask button, focus rings, the caret, text selection (at 28% alpha), the brand mark, turn numbers (Q1), example-question letters, and source-card hover seams. In code it also colours strings. Hover brightens it to Lime Hover (#d4ff52) and press darkens it to Lime Press (#b2dc26).

### Secondary
- **Function Cyan** (#3fd8ff): Code identifiers and functions. Used for the imported name in source import lines, inline `code` (over an 8% cyan wash), links inside answers (underline at 40% alpha), and hljs titles and built-ins.
- **Keyword Pink** (#ff4fa3): Language keywords only (`from`, `import`, hljs keywords and literals).
- **Pending Amber** (#ffb23e): In progress and not covered. Used for the status line, the pending note in the Sources panel, the "Not covered in the docs" notice (45% border, 6% wash, Amber Ink #ffd9a0 text), and the amber seams around nearest-page sources on an uncovered answer.
- **Error Red** (#ff5a5f): Errors only. Used for the error notice (50% border, 6% wash, Red Ink #ffc9ca text) and the composer's over-length warning.
- **Literal Lavender** (#b9a7ff): Numbers, constants and types inside code blocks only.

### Neutral
- **Ground** (#0f1115): The page, composer dock, code blocks and source cards.
- **Panel** (#14161b): The header bar, Sources panel, focused turn and example questions. Also the `theme-color`.
- **Raised** (#1d2027): The composer field, toast, table headers, and hover fill for outline and quiet buttons.
- **Seam** (#2a2e37): Every 1px divider and resting card border.
- **Seam Strong** (#3a3f4b): Interactive outlines at rest (outline button, composer field, toast, kbd) and the scrollbar thumb.
- **Text** (#e8eaf0): Headings, controls, code.
- **Text Body** (#d4d7df): Long-form answer prose and empty-state copy.
- **Muted** (#8a90a0): Secondary labels, panel headers, paths, hints, code comments, list markers.
- **Code Attr** (#c9d1e3): hljs attributes, params and properties.

### Named Rules
**The One Job Rule.** Each accent has a single meaning: lime is action and selection, cyan is code and functions, pink is keywords, amber is in progress or not covered, red is errors, lavender is literals. Do not use an accent for anything outside its job.

**The Amber Honesty Rule.** An answer the docs don't cover is amber all the way through: the notice, the panel note, and the seams around its nearest pages. It never uses lime, so it can't pass for a sourced answer.

## Typography

**UI Font:** Geist Variable (system-ui, sans-serif fallback), loaded from `@fontsource-variable/geist`.
**Mono Font:** Geist Mono Variable (ui-monospace, Menlo fallback), loaded from `@fontsource-variable/geist-mono`.

Geist carries every heading, control and paragraph. Geist Mono carries code, plus anything that is a figure or an identifier: turn numbers, the in-view guide, status text, source numbers and import lines. The page sets `font-synthesis: none`.

### Hierarchy
- **Display** (600, 26px, 1.2, -0.02em): The empty-state heading only.
- **Headline** (600, 19px, 1.35, -0.01em, balanced wrap): The question at the top of each turn.
- **Body** (400, 15.5px, 1.65, 70ch measure): Markdown answer prose. Headings inside answers stay at 15.5 to 17px, weight 600, so they never outrank the question.
- **UI** (400, 15px, 1.6): Root text, composer input, example questions.
- **Control** (500, 13px): Buttons, source titles, panel notes. The primary button uses 600.
- **Label Caps** (600, 11px, 0.1em, uppercase): Panel headers ("Sources", "Example") and the inline sources heading.
- **Code** (Mono 400, 13.5px, 1.65): Code block bodies. Import lines use Mono 400 at 13px/1.5.
- **Mono Meta** (Mono 500, 12px, tabular figures): Turn numbers, the in-view guide, status text, panel-head Q index. 11px for code-block language labels, source numbers and kbd.

## Layout

The app is a full-height grid: a 52px header bar over a work area. On desktop the work area has two columns, the thread (1fr) and the Sources panel (400px), separated by a 1px seam. The thread scrolls inside its own pane (padding 28px 24px 40px) with a 760px measure, and the composer docks at the bottom of that pane. The Sources panel scrolls on its own, with 20px padding and a footer pinned by `margin-top: auto`.

The header puts the brand (lime mark, name, muted scope after a seam) on the left and the mono in-view guide beside it. New chat sits alone at the far right.

Spacing steps are 4, 8, 12, 16, 20, 24 and 28px, with 14px used for some inner insets (notices, composer top padding, panel-head gap). Turns are 16px apart. Cards in a list are 8px apart.

Breakpoints:
- **1024px and below (beside the editor):** one column. The Sources panel is hidden, each turn shows its sources inline, every turn is at full opacity, the focused-turn lift is turned off, and turns are split by bottom seams.
- **640px and below:** the brand scope, in-view guide and composer hint are hidden, and the bar and composer padding drop to 14 to 16px.

## Elevation & Depth

This system is flat. Depth comes only from tonal steps (ground, then panel, then raised) and 1px seams. There are no box-shadows anywhere.

**Shadow Vocabulary:** none.

**The Seam, Not Shadow Rule.** To separate or lift something, step it up one surface tone and/or give it a 1px seam. The focused turn shows how: panel fill, seam border, full opacity, against dimmed neighbours at 0.62 opacity.

## Shapes

Corners are small and consistent. 6px is the default for buttons, cards, notices, code blocks and tables. 8px is for larger containers (turns, composer field, toast). 4px is for small inner pieces (inline code, kbd, copy and close buttons). A 999px pill is used only for the status line. The brand mark is a 10px square with 2px corners. Every border is 1px solid. The 2px lime focus outline with a 2px offset is the only thicker line. Icons are Lucide line icons at 14 to 16px.

## Components

### Buttons
Compact console controls, 32px tall with 6px corners and 13px/500 Geist, plus a 6px icon gap.
- **Primary (Ask):** lime fill with ground text at weight 600. Hover #d4ff52, press #b2dc26. When disabled it becomes a 14% lime wash with a 28% lime border and 62% lime text. It is not greyed out, so it still reads as the action.
- **Outline (New chat):** transparent with a Seam Strong border. Hover fills it with Raised. When disabled the text is Muted and the border drops to Seam.
- **Quiet (Undo, Retry, Remove):** 28px tall, 8px padding, no border. Hover fills it with Raised.
- All transitions are 160ms with the house ease.

### Turn
A numbered reading block. The lime Mono Q-number sits on the headline's baseline. Turns rest at 0.62 opacity (0.85 on hover). The focused turn is at full opacity on a Panel fill with a seam border and 8px corners. Changes are 180ms.

### Source card (signature)
A link card on Ground with a seam border and 6px corners. Its first line is a Mono import line (pink keywords, text module, cyan name, ellipsized). Under it is a meta row: Mono source number, title at 13px/500, and a muted path. An up-right arrow sits in the corner. Hover turns the border and arrow lime. Inside an uncovered answer the seams are amber at 30% and the import line is at 75% opacity.

### Status line
An amber Mono pill with a 35% amber border and a pulsing 6px dot (1.2s). Its text swaps in place with a 220ms rise as the phase changes (Searching the docs, Reading retrieved pages, Writing the answer), followed by a generated ellipsis.

### Notices
A 16px icon column plus a text column, 6px corners, 14px/1.5 text. The gap notice is amber and the error notice is red, each as a border, a 6% wash and a light ink colour. The error notice puts quiet buttons in its action row.

### Composer
Docked on Ground above a top seam. The field is Raised with a Seam Strong border and 8px corners, and the border turns lime on focus-within. The textarea grows with its content (`field-sizing: content`, 32 to 200px). The Ask button is bottom-aligned. A muted 12px hint below can show a kbd.

### Code block
Sits on Ground with a seam border. A 32px bar shows the lowercase Mono language label and a Copy button. The body is 13.5px Mono with the syntax accents applied.

### Sources panel
A Panel surface with a Label Caps header and a lime Mono Q-index on the right. When empty it shows an explanation and an inert example card. The footer is a seam-topped scope note.

### Example question
A full-width Panel button on the empty state with a seam border and 6px corners, led by a lime Mono letter (a, b, c). Hover turns the border lime.

### Toast
Raised with a Seam Strong border and 8px corners. It is centred over the thread column (not the window) on desktop and rises in over 200ms. It holds a Quiet Undo and a 28px close button.

## Do's and Don'ts

### Do:
- **Do** separate surfaces with 1px seams (#2a2e37) and tonal steps (#0f1115, then #14161b, then #1d2027).
- **Do** keep lime (#c6f432) for actions, selection and focus only, with one lime action per region.
- **Do** set figures, counters, identifiers and source lines in Geist Mono, with tabular numerals where they count.
- **Do** mark not-covered and in-progress states in amber (#ffb23e) from end to end, and errors in red (#ff5a5f) only.
- **Do** write sources as import lines (pink keywords, cyan names) and give them their own panel.
- **Do** use 160ms for colour transitions, 180ms for turn focus and 200 to 220ms for entrances, all on cubic-bezier(0.22, 1, 0.36, 1), and respect reduced motion.

### Don't:
- **Don't** add box-shadows, glows or glass blur. The system is flat.
- **Don't** put sources in chips under the answer on desktop. Inline sources are the narrow-screen fallback only.
- **Don't** give an accent a second job (cyan as a button, amber as a highlight, red for anything that isn't an error).
- **Don't** wrap the conversation in centred chat bubbles.
- **Don't** use corners larger than 8px, except the status pill.
