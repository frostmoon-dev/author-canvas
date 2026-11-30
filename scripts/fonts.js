/* ==========================================================================
   COLORATURA — Type Foundry & Downloadable Font Studio
   38+ curated typefaces across Literary Serif, Modern & Accessibility Sans,
   Typewriter Monospace, Poetic Script/Handwriting, and Display/Editorial.
   Supports on-demand Google Fonts loading, direct .zip download, offline
   @font-face CSS kit export, and local .ttf/.otf/.woff/.woff2 upload.
   ========================================================================== */

export const FONT_CATALOG = [
  // --- LITERARY & BOOKMAKER SERIFS ---
  { family: 'Vollkorn', category: 'serif', weights: 'ital,wght@0,400;0,500;0,600;0,700;1,400;1,600', note: 'Hearty German book face with ink-rich serifs and warm italics' },
  { family: 'Baskervville', category: 'serif', weights: 'ital@0;1', note: 'Authentic 18th-century Baskerville press revival for chapter titles' },
  { family: 'EB Garamond', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Timeless 16th-century book typography' },
  { family: 'Bitter', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Contemporary slab-serif engineered for comfortable long reading' },
  { family: 'Newsreader', category: 'serif', weights: 'ital,opsz,wght@0,6..72,400..700;1,6..72,400..600', note: 'Optical-size serif built for long-form screen reading' },
  { family: 'Lora', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Brushed contemporary literary serif with warm curves' },
  { family: 'Spectral', category: 'serif', weights: 'ital,wght@0,400;0,500;0,600;1,400;1,500', note: 'Production Type serif built for digital fiction' },
  { family: 'Crimson Pro', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Refined old-style book face with crisp italics' },
  { family: 'Libre Baskerville', category: 'serif', weights: 'ital,wght@0,400;0,700;1,400', note: 'Classic wide-counter novel serif for effortless scanning' },
  { family: 'Merriweather', category: 'serif', weights: 'ital,wght@0,300;0,400;0,700;1,400', note: 'Sturdy high-x-height serif for long daylight drafting' },
  { family: 'Cormorant Garamond', category: 'serif', weights: 'ital,wght@0,400;0,500;0,600;0,700;1,400;1,600', note: 'High-contrast French display & poetic serif' },
  { family: 'Playfair Display', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Editorial chapter title serif' },
  { family: 'Fraunces', category: 'serif', weights: 'ital,opsz,wght@0,9..144,400..700;1,9..144,400..600', note: 'Soft expressive old-style serif with organic warmth' },
  { family: 'Cardo', category: 'serif', weights: 'ital,wght@0,400;0,700;1,400', note: 'Scholarly Renaissance serif for essays & historical prose' },
  { family: 'Bodoni Moda', category: 'serif', weights: 'ital,opsz,wght@0,6..96,400..700;1,6..96,400..600', note: 'Sculpted Didone elegance for dramatic chapter openings' },
  { family: 'Literata', category: 'serif', weights: 'ital,opsz,wght@0,7..72,400..700;1,7..72,400..600', note: 'Designed expressly for e-books and sustained reading' },
  { family: 'Alegreya', category: 'serif', weights: 'ital,wght@0,400..700;1,400..600', note: 'Calligraphic rhythm crafted specifically for literature' },

  // --- MODERN & READABILITY SANS ---
  { family: 'Karla', category: 'sans', weights: 'ital,wght@0,400..700;1,400..600', note: 'Quirky, human grotesque with warm editorial character' },
  { family: 'Atkinson Hyperlegible', category: 'sans', weights: 'ital,wght@0,400;0,700;1,400;1,700', note: 'Braille Institute typeface for peak character distinction' },
  { family: 'Lexend', category: 'sans', weights: 'wght@300..700', note: 'Scientifically spaced to reduce visual crowding & fatigue' },
  { family: 'Source Sans 3', category: 'sans', weights: 'ital,wght@0,400..700;1,400..600', note: 'Adobe humanist sans designed for extended prose' },
  { family: 'Work Sans', category: 'sans', weights: 'ital,wght@0,400..700;1,400..600', note: 'Open-aperture grotesque with gentle rhythm' },
  { family: 'Plus Jakarta Sans', category: 'sans', weights: 'ital,wght@0,400..700;1,400..600', note: 'Contemporary editorial humanist sans' },
  { family: 'DM Sans', category: 'sans', weights: 'ital,opsz,wght@0,9..40,400..700;1,9..40,400..600', note: 'Clean low-contrast geometric sans' },
  { family: 'Outfit', category: 'sans', weights: 'wght@300..700', note: 'Modern sculptural geometric sans' },
  { family: 'Inter', category: 'sans', weights: 'wght@300..700', note: 'Neutral UI sans-serif for technical notes' },

  // --- TYPEWRITER & SCREENPLAY MONOSPACE ---
  { family: 'Courier Prime', category: 'mono', weights: 'ital,wght@0,400;0,700;1,400;1,700', note: 'Gold-standard screenplay & draft typewriter face' },
  { family: 'Special Elite', category: 'mono', weights: 'wght@400', note: 'Vintage analog ink-ribbon mechanical typewriter' },
  { family: 'IBM Plex Mono', category: 'mono', weights: 'ital,wght@0,400;0,500;0,600;1,400', note: 'Crisp editorial technical & zine monospace' },
  { family: 'Cutive Mono', category: 'mono', weights: 'wght@400', note: 'Delicate classic typewriter serif monospace' },
  { family: 'JetBrains Mono', category: 'mono', weights: 'ital,wght@0,400..600;1,400', note: 'Tall x-height modern monospace for structured drafting' },
  { family: 'Space Mono', category: 'mono', weights: 'ital,wght@0,400;0,700;1,400', note: 'Expressive retro-futurist drafting monospace' },

  // --- HANDWRITTEN, LETTERS & CALLIGRAPHY ---
  { family: 'La Belle Aurore', category: 'script', weights: 'wght@400', note: 'Intimate cursive ink penmanship for epistolary letters' },
  { family: 'Reenie Beanie', category: 'script', weights: 'wght@400', note: 'Loose ballpoint notebook margin handwriting' },
  { family: 'Caveat', category: 'script', weights: 'wght@400..700', note: 'Natural handwritten journal script' },
  { family: 'Dancing Script', category: 'script', weights: 'wght@400..700', note: 'Fluid calligraphy for dedications & epigraphs' },
  { family: 'Satisfy', category: 'script', weights: 'wght@400', note: 'Timeless brush script with graceful flow' },
  { family: 'Parisienne', category: 'script', weights: 'wght@400', note: 'Delicate 1960s Parisian letter script' },

  // --- DISPLAY, FANTASY & EDITORIAL TITLES ---
  { family: 'IM Fell English', category: 'display', weights: 'ital@0;1', note: 'Antique 17th-century folio press for gothic & folk tales' },
  { family: 'Cinzel', category: 'display', weights: 'wght@400..700', note: 'Classical engraved Roman capitals for epic novels' },
  { family: 'Syne', category: 'display', weights: 'wght@500..700', note: 'Avant-garde art-book display typeface' },
  { family: 'UnifrakturMaguntia', category: 'display', weights: 'wght@400', note: 'Blackletter manuscript display for fairy tales & lore' }
];

export const CURATED_PAIRINGS = [
  { name: 'Press Edition', heading: 'Baskervville', body: 'Vollkorn', vibe: 'Hand-inked print book' },
  { name: 'Antique Folio', heading: 'IM Fell English', body: 'EB Garamond', vibe: 'Folklore & gothic tales' },
  { name: 'Dyslexia-Friendly Flow', heading: 'Lexend', body: 'Atkinson Hyperlegible', vibe: 'Zero visual crowding' },
  { name: 'Screenplay Draft', heading: 'Courier Prime', body: 'Courier Prime', vibe: 'Classic script rhythm' },
  { name: 'Modern Novelist', heading: 'Fraunces', body: 'Bitter', vibe: 'Sturdy contemporary prose' },
  { name: 'Epistolary Letters', heading: 'Baskervville', body: 'La Belle Aurore', vibe: 'Handwritten correspondence' }
];

const loadedFamilies = new Set(['Baskervville', 'Vollkorn', 'Karla', 'Courier Prime']);

export function ensureFontLoaded(family) {
  if (!family || loadedFamilies.has(family)) return;
  const entry = FONT_CATALOG.find((f) => f.family === family);
  if (!entry) return;
  loadedFamilies.add(family);
  const encoded = entry.family.replace(/ /g, '+');
  const href = `https://fonts.googleapis.com/css2?family=${encoded}:${entry.weights}&display=swap`;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export function getGoogleFontDownloadUrl(family) {
  return `https://fonts.google.com/download?family=${encodeURIComponent(family)}`;
}

export function getGoogleFontSpecimenUrl(family) {
  return `https://fonts.google.com/specimen/${encodeURIComponent(family.replace(/ /g, '+'))}`;
}

export async function downloadFontCssKit(family) {
  const entry = FONT_CATALOG.find((f) => f.family === family);
  const encoded = family.replace(/ /g, '+');
  const cssUrl = entry
    ? `https://fonts.googleapis.com/css2?family=${encoded}:${entry.weights}&display=swap`
    : `https://fonts.googleapis.com/css2?family=${encoded}&display=swap`;

  let cssContent = `/* Coloratura Type Kit — ${family} */\n@import url('${cssUrl}');\n\n/* Apply to your web or e-book stylesheet: */\n.manuscript-body {\n  font-family: '${family}', Georgia, serif;\n}\n`;
  try {
    const res = await fetch(cssUrl);
    if (res.ok) {
      const fetched = await res.text();
      cssContent = `/* Coloratura Webfont Kit — ${family} */\n/* Direct ZIP archive: ${getGoogleFontDownloadUrl(family)} */\n\n${fetched}\n`;
    }
  } catch {
    // Fallback to clean @import stylesheet if offline or blocked by CORS
  }

  const blob = new Blob([cssContent], { type: 'text/css;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${family.toLowerCase().replace(/\s+/g, '-')}-font-kit.css`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function registerLocalFontFile(file) {
  const rawName = file.name.replace(/\.(ttf|otf|woff2?|eot)$/i, '');
  const cleanName = rawName.replace(/[-_]+/g, ' ').trim() || 'Custom Typeface';
  const buffer = await file.arrayBuffer();
  const face = new FontFace(cleanName, buffer);
  const loaded = await face.load();
  document.fonts.add(loaded);
  loadedFamilies.add(cleanName);
  return {
    family: cleanName,
    category: 'custom',
    note: `Imported local font (${file.name})`
  };
}
