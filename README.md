# Coloratura — Literary Writing Folio & Story Canvas

> *Inspired by Ichiko Aoba’s **"Coloratura"** (Luminescent Creatures) — a tactile, print-press sanctuary for writing stories, novels, poetry, essays, and working gently through creative blocks.*

## Color Harmony & Readability Research

Built directly from the provided anchor palette:

| Swatch | Hex | Role in Coloratura |
| :--- | :--- | :--- |
| **Blush Veil** | `#BDB3B1` | Soft ambient desk chrome, low-glare twilight paper, muted archival frames |
| **Cocoa Noir** | `#2D2322` | Primary warm espresso ink in daylight modes; velvety nocturnal sheet in dark mode |
| **Dusty Mauve** | `#9E7B81` | Editorial punctuation, silk bookmark ribbon, selection wash, drop caps & narrative threads |

### Why Warm-on-Warm WCAG AAA Prevents Eye Fatigue
Pure `#000000` on `#FFFFFF` (`21:1` contrast) triggers halation and visual strain during multi-hour drafting sessions—especially for astigmatic or dyslexic writers. Coloratura derives three warm monochromatic-analogous reading surfaces calibrated inside the **7.45:1 – 13.74:1 (WCAG AAA)** comfort window:

1. **Veil Paper (Daylight Cotton)** — `#2D2322` on `#F6F2F1` (**13.74:1 AAA**)
2. **Blush Veil (Low-Glare Twilight)** — `#2D2322` on `#CBC2C0` / `#BDB3B1` (**8.74:1 / 7.45:1 AAA**)
3. **Cocoa Nocturne (Evening Folio)** — `#ECE5E3` on `#2D2322` (**12.28:1 AAA**)

## Craft Philosophy (Anti-AI-Slop Design)
- **Zero gradients, glowing orbs, or frosted glassmorphism** — honest solid linen and cotton paper surfaces with crisp stationery edges (`2px`–`3px`), physical stacked-page offset shadows, and printer’s crop marks.
- **Distinctive Print-Press Typography** — defaults to **Baskervville** (headings), **Vollkorn** (body prose), **Karla** (UI), and **Courier Prime** (folio numerals) instead of generic SaaS defaults.
- **Custom Drypoint Botanical Frontispiece & Ex-Libris Plate** (`assets/bookplate.jpg`) — lily, coastal reed, and concentric water-ripple etching blended directly onto the writing sheet (toggleable anytime).
- **Physical Stationery Finishes** — switch between **Cotton Rag**, **Laid Ruled**, **Margin Ledger**, and **Smooth Press**, plus an interactive woven Dusty Mauve **silk bookmark ribbon** that drops an instant snapshot when tugged.

## Key Capabilities

- **Modern + Classic Rich Text Editor (`The Page`)**
  - **Slash Command Menu (`/`)**: Insert Chapter/Section/Scene Headings, Drop Cap paragraphs, Literary Epigraphs, Pull Quotes, Author Marginalia notes, Poetry Stanzas, Screenplay Blocks, Ornamental Scene Breaks (`✦ ✦ ✦`), interactive Revision Checklists, Tables, Inline Figures, and Footnotes.
  - **Floating Selection Bubble Toolbar**: Inline formatting, Mauve watercolor wash, links, small caps, or one-click sheltering in the **Darlings Vault**.
  - **Live Markdown & Smart Typography**: `# `, `## `, `> `, `- `, `---`, `--` → `—`, `...` → `…`.
  - **Writer Ergonomics**: Focus Spotlight, Typewriter Carriage centering, Classic Book Paragraph Indentation toggle, `56ch`–`76ch` line measure, Stillness (Zen) Mode, and Find & Replace (`Ctrl/Cmd+F`).
- **Type Foundry & Specimen Book (42+ Downloadable Typefaces)**
  - Categorized across **Book Serifs**, **Readability & Humanist Sans** (*Atkinson Hyperlegible*, *Lexend*, *Karla*), **Typewriter Monospace** (*Courier Prime*, *Special Elite*), **Handwritten/Letters**, and **Display/Folklore**.
  - Independent Heading & Body pairing, 1-click Print Pairings, **direct `.zip` download** + **`@font-face` CSS kit download**, and **local `.ttf`/`.otf`/`.woff`/`.woff2` font file upload**.
- **Spatial Story Canvas**
  - Pan/zoom archival pinboard for Scene Beats, Characters, Settings, Sensory Motifs, and Plot Threads.
  - Tie curved SVG narrative threads between cards and promote any card directly into a manuscript chapter.
- **Field Notebook (Creative Block Atelier)**
  - **Oblique Card Deck**: `3×5` letterpress prompt cards you can shuffle, pin above the page, or paste straight in.
  - **No-Backspace Timer**: Timed 3 / 5 / 10-minute freewrite that locks Backspace while the clock runs.
  - **Water Ripple Pause**: Guided 4–4–6 concentric ink-on-water SVG breathing pause.
  - **Room Soundscapes**: Web Audio synthesized *Celesta Harmonics*, *Nocturne Tide*, *Rain on Glass*, and *Analog Room Tone*.
  - **Margin Scratchpad & Darlings Vault**: Safe shelter for stray phrasing and cut sentences.
- **Persistence, Snapshots & Multi-Format Export**
  - Automatic `localStorage` persistence, named Draft Snapshots (`Ctrl+S` or silk bookmark), imports (`.md`, `.txt`, `.json`), and exports to **Typeset HTML Book**, **Markdown (`.md`)**, **Word (`.doc`)**, **Plain Text (`.txt`)**, **Full JSON Archive**, and **Print / PDF**.

## Running Locally

Zero build step required — serve with any static server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.
