# AGENTS.md

Permanent project rules and engineering guidelines for **Haikyuu!! — The Flight of the Crows**.

## Project Identity

- **Project:** Haikyuu!! — The Flight of the Crows
- **Purpose:** Premium interactive editorial fan experience
- **Target:** Embarko Student Challenge

### Existing Technology

- Next.js App Router (`next`)
- React (`react`, `react-dom`)
- Tailwind CSS (`tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css`)
- Motion (`motion` / `motion/react`)
- Custom WebGL2 rendering (`components/InfiniteMenu.jsx`)
- JavaScript and TypeScript
- Lucide React (`lucide-react`)

Preserve the existing architecture unless a specific task explicitly requires a change.

---

## Design System

### Preserve

- Warm off-white dotted paper background (`#ECE9E1` light mode canvas)
- Dark obsidian theme (`#121212` dark mode canvas)
- Karasuno orange accent (`#D94E1F` light / `#FF6E40` dark)
- Bricolage Grotesque display typography (`app/fonts/bricolage-grotesque-latin.woff2`)
- Fraunces italic accent typography (`app/fonts/fraunces-italic-latin.woff2`)
- JetBrains Mono editorial metadata (`app/fonts/jetbrains-mono-latin.woff2`)
- Japanese text and editorial numbering
- Existing artwork and image quality
- Premium editorial spacing
- Existing visual hierarchy
- Theme-aware CSS custom properties (`app/globals.css`)

### Avoid Introducing

- Unrelated gradients
- Excessive neon effects
- Generic SaaS-style components
- Excessive glassmorphism
- Unnecessary decorative cards
- Random emoji decorations
- Unnecessary new fonts
- Unrelated colour palettes
- Excessive visual clutter

---

## Animation Rules

Preserve the existing `components/MotionSystem.jsx` architecture.

- Scroll animations must remain repeatable.
- Maintain approximately 15% entry visibility where appropriate.
- Reset only after elements fully leave the viewport.
- Never apply a single reset observer to an entire tall section.
- Preserve responsive multi-line heading reveals.
- Prevent animation flicker and unexpected disappearing content.
- Preserve `prefers-reduced-motion` support (both JS hooks and CSS media queries).
- Prefer `transform` and `opacity` for continuous animations.
- Avoid unnecessary React renders during pointer movement (use motion values).
- Clean up event listeners, animation frames, timers, and observers on unmount.
- Avoid scroll hijacking and artificial scroll delays.

---

## Character Archive Protection

(`components/CharacterArchive.jsx`, `components/InfiniteMenu.jsx`, `components/InfiniteMenu.css`)

Preserve:

- Custom WebGL2 renderer
- Existing sphere orientation
- Quaternion rotation
- Inertia and snapping
- Texture atlas
- Double-buffered image transitions (Slot 0 / Slot 1)
- Async image race-condition protection (`operationIdRef` / `loadSeq`)
- Correct preview-to-artwork mapping
- WebGL context recovery (`webglcontextlost` / `webglcontextrestored`)
- Accessible grid fallback when WebGL2 is unavailable
- Keyboard navigation (Arrow keys / Enter)
- Escape handling
- Full character artwork aspect ratios (`3:4` vertical posters, `1:1` previews)

Do not rewrite or replace the sphere engine unless explicitly requested.

---

## Gallery Protection

(`components/Gallery.jsx`)

Preserve:

- Sticky stacking behaviour (desktop staggered depth stack + mobile full-cover sticky stack)
- Non-sticky `h-0` flow anchors (do not add flex `gap` on the stack container)
- Gallery progress index (desktop rail & mobile compact sticky bar)
- Correct navbar offsets (`--nav-height` pinned to collapsed pill footprint)
- Fullscreen artwork viewer (portal lightbox with knockout zoom, slide-out panel, and typewriter note)
- Keyboard and swipe navigation
- Scroll position and focus restoration
- Responsive short-height fallbacks

Avoid introducing transforms, overflow constraints (`overflow: hidden` instead of `overflow-x: clip`), or layout gaps that break sticky positioning.

---

## Development Workflow

- Implement only the requested phase.
- Prefer targeted modifications.
- Inspect dependencies between components before editing.
- Avoid unnecessary refactoring.
- Preserve unrelated working features.
- Do not introduce new dependencies without explaining why.
- Do not change the framework or package manager unnecessarily.
- Never silently replace artwork.
- Preserve Embarko deployment configuration (`embarko.json`, `.embarko-base`).
- Keep the global SVG `#goo` filter mounted (never `display: none`) so `BlobButton` works in Firefox/Safari.
- Never commit, push, merge, or deploy unless explicitly requested.

---

## Verification Requirements

After implementation tasks, verify as applicable:

- TypeScript checks (`npx tsc --noEmit`)
- ESLint (`npm run lint`)
- Production build (`node .\node_modules\next\dist\bin\next build` on Windows PowerShell)
- Browser console errors
- Failed image requests
- Responsive layouts
- Desktop and mobile interactions
- Light and dark themes
- Reduced motion (`prefers-reduced-motion: reduce`)
- Keyboard accessibility
- Repeated scrolling in both directions

### Target Viewports

- `360 × 800`
- `390 × 844`
- `430 × 932`
- `768 × 1024`
- `1366 × 768`
- `1440 × 900`
- `1920 × 1080`

Always report any checks that could not actually be performed.
