# Coloratura — Literary Writing Folio & Story Canvas

> *Inspired by Ichiko Aoba’s **"Coloratura"** (Luminescent Creatures) — a tactile, print-press sanctuary for writing stories, novels, poetry, essays, and working gently through creative blocks.*

## Color Harmony & Readability Research

Built directly from the 4-quadrant organic paper palette:

| Swatch | Hex | Role in Coloratura |
| :--- | :--- | :--- |
| **Slate Mist** | `#858DA0` | Coastal dusk theme, editorial accents, silk bookmark ribbon, drop caps & narrative threads |
| **Warm Oat** | `#B3A696` | Kraft linen theme, outer desk surface, archival borders & secondary metadata |
| **Raw Cream** | `#D9D1C4` | Daylight unbleached cotton sheet (`#EAE4DA` / `#D9D1C4`), primary light ink in dark modes |
| **Deep Umber** | `#53403C` | Espresso ink (`#3A2C29` / `#53403C`) in light modes; velvety dark folio sheet in night mode |

### Calibrated Contrast for Multi-Hour Writing
1. **Raw Cream (Default Daylight)** — `#3A2C29` on `#EAE4DA` (**10.37:1 AAA**)
2. **Warm Oat (Kraft Linen)** — `#3A2C29` on `#C6BBA9` (**7.05:1 AAA**)
3. **Slate Mist (Coastal Dusk)** — `#EAE4DA` on `#454D5E` (**6.10:1 AA+**)
4. **Deep Umber (Espresso Night)** — `#ECE6DC` on `#3E302D` (**10.16:1 AAA**)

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
- **Universal Multi-Provider Literary Co-Writer (`Field Notebook → AI`, Bubble Bar & `/ai`)**
  - Supports **DeepSeek (default — V3 / R1)**, **OpenRouter (free DeepSeek, Llama & Gemma tiers)**, **Groq (free tier, no card)**, **ChatGPT (OpenAI)**, **Claude (Anthropic)**, **Gemini (Google)**, **Ollama / Local (100% free, no key)**, and any **Custom OpenAI-compatible** endpoint.
  - All API keys stay strictly in local browser storage, with one-click model discovery (`Load Models`) and custom model ID input.
  - Highlight any snippet on the page (or pull recent scene text + Story Canvas character/motif cards) and choose **Continue**, **Unblock**, **Deepen**, **Dialogue**, **Polish**, or **Custom** directions across Short / Medium / Long lengths.
  - Review drafts in an archival Proof Slip and **Insert at Cursor**, **Replace Snippet** (with `Ctrl+Z` undo), or shelter in the **Darlings Vault**.
- **8 Curated Palette & Font Editions**
  - Switch complete WCAG-calibrated paper + typography Editions in one click from the **Paper** tab or **Type Foundry & Specimen Book**, or mix any of the 8 palettes with 42+ downloadable fonts freely.
- **Persistence, Snapshots & Multi-Format Export**
  - Automatic `localStorage` persistence, named Draft Snapshots (`Ctrl+S` or silk bookmark), imports (`.md`, `.txt`, `.json`), and exports to **Typeset HTML Book**, **Markdown (`.md`)**, **Word (`.doc`)**, **Plain Text (`.txt`)**, **Full JSON Archive**, and **Print / PDF**.

## Running Locally

Zero build step required — serve with any static server:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.
