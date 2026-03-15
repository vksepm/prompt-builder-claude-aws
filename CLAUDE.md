# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A zero-dependency, zero-build-step static SPA for exploring and generating AI prompting technique prompts. Works directly from `file://` — no server, no npm, no bundler.

**Status**: specified but not yet implemented. Only `PRD.md`, `SRS.md`, and `PROMPT_TEMPLATES_GUIDE.md` exist. No source files yet.

## Running the app

Open `index.html` in any modern browser. No build or install step required.

## File structure

| File | ~Lines | Role |
|---|---|---|
| `index.html` | ~270 | App shell, static DOM skeleton |
| `styles.css` | ~1200 | Design system (tokens, all component styles) |
| `prompts-data.js` | ~3800 | Data layer — global `const TECHNIQUES = [...]` |
| `app.js` | ~1000 | All logic: state, rendering, events, keyboard nav |

## Architecture

- **Data-driven**: all UI generated from `TECHNIQUES[]` in `prompts-data.js`; no technique-specific code in the UI layer
- **Script load order**: `prompts-data.js` first (declares global `TECHNIQUES`), then `app.js`
- **State**: single `state` object in `app.js`, mutated directly — no reactivity, no event bus
- **Theming**: CSS custom properties on `:root`, overridden on `[data-theme="dark"]` on `<html>`; persisted to `localStorage` key `pb-theme`
- **Routing**: `history.replaceState` writes selected technique ID to URL hash; read once on load in `init()`
- **Template functions**: each technique has a `template(values) => string` pure function (supports conditional logic, not just string interpolation)
- **Multi-step wizard**: `#step-section` DOM subtree is destroyed and recreated on each step navigation; values accumulate in `state.stepValues`
- **Keyboard shortcuts**: single `keydown` listener on `document` with priority: modifier keys → Escape → (guard: inInput or modalOpen?) → single-key shortcuts
- **XSS prevention**: `escapeHtml()` / `escapeAttr()` for `innerHTML`, `textContent` for template output, `.value` for user input (never inserted as HTML)

## Key extension points

- **Add a technique**: only edit `prompts-data.js` (follow schema in SRS Section 4.1)
- **Add a category**: add to `CATEGORY_CLASSES` + `CATEGORY_ORDER` in `app.js`, add badge CSS class + two tokens in `styles.css`, then use in `prompts-data.js`
- **Add a field type**: add `else if` branch in `buildFieldHTML()` in `app.js`, add CSS, use `type:` in data

## Specs

- `PRD.md` — feature requirements and UX principles
- `SRS.md` — component specs, state shape, rendering lifecycle, design token tables
- `PROMPT_TEMPLATES_GUIDE.md` — prompting technique content
