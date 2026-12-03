/* ==========================================================================
   COLORATURA — Curated Palette + Typography Editions
   8 research-backed, WCAG AA+/AAA combinations pairing tactile paper tones
   with distinctive bookmaker typography. Users can apply any Edition in one
   click OR mix any palette with any of the 42+ fonts independently.
   ========================================================================== */

export const EDITIONS = [
  {
    id: 'coloratura-press',
    name: 'Coloratura Press',
    theme: 'raw-cream',
    headingFont: 'Baskervville',
    bodyFont: 'Vollkorn',
    contrast: '10.37 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Literary fiction, essays & quiet novels',
    previewBg: '#EAE4DA',
    previewInk: '#3A2C29',
    previewAccent: '#465368',
    previewBorder: '#B3A696',
    note: 'Unbleached raw cream paper (#EAE4DA / #D9D1C4) with Deep Umber ink (#3A2C29) and Slate Mist accents (#465368).',
    swatches: [
      { name: 'Slate Mist', hex: '#858DA0' },
      { name: 'Warm Oat', hex: '#B3A696' },
      { name: 'Raw Cream', hex: '#D9D1C4' },
      { name: 'Deep Umber', hex: '#53403C' }
    ]
  },
  {
    id: 'kraft-field',
    name: 'Kraft Field Journal',
    theme: 'warm-oat',
    headingFont: 'Fraunces',
    bodyFont: 'Bitter',
    contrast: '7.05 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Afternoon drafting, travelogues & field notes',
    previewBg: '#C6BBA9',
    previewInk: '#3A2C29',
    previewAccent: '#3A475A',
    previewBorder: '#9B8D7C',
    note: 'Kraft oat linen (#C6BBA9 / #B3A696) paired with Deep Umber ink (#3A2C29). Low-glare tone for long daylight sessions.',
    swatches: [
      { name: 'Warm Oat', hex: '#B3A696' },
      { name: 'Kraft Sheet', hex: '#C6BBA9' },
      { name: 'Deep Slate', hex: '#3A475A' },
      { name: 'Deep Umber', hex: '#53403C' }
    ]
  },
  {
    id: 'harbor-dusk',
    name: 'Harbor Dusk',
    theme: 'slate-mist',
    headingFont: 'Playfair Display',
    bodyFont: 'Spectral',
    contrast: '6.10 : 1',
    grade: 'WCAG AA+',
    bestFor: 'Coastal fiction, poetry & atmospheric prose',
    previewBg: '#454D5E',
    previewInk: '#EAE4DA',
    previewAccent: '#D9D1C4',
    previewBorder: '#858DA0',
    note: 'Coastal chambray slate (#454D5E / #858DA0) with warm Raw Cream ink (#EAE4DA) for calm dusk writing.',
    swatches: [
      { name: 'Slate Mist', hex: '#858DA0' },
      { name: 'Harbor Dusk', hex: '#454D5E' },
      { name: 'Raw Cream', hex: '#EAE4DA' },
      { name: 'Warm Oat', hex: '#B3A696' }
    ]
  },
  {
    id: 'umber-nocturne',
    name: 'Umber Nocturne',
    theme: 'deep-umber',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Lora',
    contrast: '10.16 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Late-night novel chapters & intimate diaries',
    previewBg: '#3E302D',
    previewInk: '#ECE6DC',
    previewAccent: '#B2BDD0',
    previewBorder: '#6B5550',
    note: 'Espresso linen night folio (#3E302D / #53403C) with Warm Cream ink (#ECE6DC) and pale Slate accents.',
    swatches: [
      { name: 'Deep Umber', hex: '#53403C' },
      { name: 'Night Folio', hex: '#3E302D' },
      { name: 'Warm Cream', hex: '#ECE6DC' },
      { name: 'Pale Slate', hex: '#B2BDD0' }
    ]
  },
  {
    id: 'kyoto-washi',
    name: 'Kyoto Washi & Moss',
    theme: 'kyoto-washi',
    headingFont: 'EB Garamond',
    bodyFont: 'Literata',
    contrast: '12.73 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Book manuscripts, calm essays & long reading',
    previewBg: '#F3EFE6',
    previewInk: '#252A26',
    previewAccent: '#3F5949',
    previewBorder: '#CFC8B8',
    note: 'Warm Japanese washi paper (#F3EFE6) with Sumi charcoal ink (#252A26) and quiet cedar moss accents (#3F5949).',
    swatches: [
      { name: 'Washi Paper', hex: '#F3EFE6' },
      { name: 'Stone Linen', hex: '#DFD8C8' },
      { name: 'Cedar Moss', hex: '#3F5949' },
      { name: 'Sumi Ink', hex: '#252A26' }
    ]
  },
  {
    id: 'blush-veil',
    name: 'Blush Veil & Cocoa',
    theme: 'blush-veil',
    headingFont: 'Bodoni Moda',
    bodyFont: 'Newsreader',
    contrast: '13.74 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Romantic fiction, epistolary letters & memoir',
    previewBg: '#F6F2F1',
    previewInk: '#2D2322',
    previewAccent: '#735057',
    previewBorder: '#BDB3B1',
    note: 'Veil cotton ivory (#F6F2F1) framed by Blush Veil (#BDB3B1), Cocoa Noir ink (#2D2322), and Dusty Mauve (#9E7B81).',
    swatches: [
      { name: 'Veil Cotton', hex: '#F6F2F1' },
      { name: 'Blush Veil', hex: '#BDB3B1' },
      { name: 'Dusty Mauve', hex: '#9E7B81' },
      { name: 'Cocoa Noir', hex: '#2D2322' }
    ]
  },
  {
    id: 'oxford-folio',
    name: 'Oxford Archival Folio',
    theme: 'oxford-folio',
    headingFont: 'IM Fell English',
    bodyFont: 'Cardo',
    contrast: '12.00 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Historical fiction, folklore & fantasy lore',
    previewBg: '#EDE3CF',
    previewInk: '#2B241E',
    previewAccent: '#7C3238',
    previewBorder: '#C7B89B',
    note: 'Aged vellum parchment (#EDE3CF) with Iron Gall ink (#2B241E) and rubricated Oxblood accents (#7C3238).',
    swatches: [
      { name: 'Parchment', hex: '#EDE3CF' },
      { name: 'Vellum Desk', hex: '#D8CCB4' },
      { name: 'Oxblood', hex: '#7C3238' },
      { name: 'Iron Gall', hex: '#2B241E' }
    ]
  },
  {
    id: 'midnight-scriptorium',
    name: 'Midnight Scriptorium',
    theme: 'midnight-scriptorium',
    headingFont: 'Courier Prime',
    bodyFont: 'Atkinson Hyperlegible',
    contrast: '12.09 : 1',
    grade: 'WCAG AAA',
    bestFor: 'Screenplays, late editing & dyslexia-friendly focus',
    previewBg: '#232528',
    previewInk: '#E6E4DF',
    previewAccent: '#D2AE76',
    previewBorder: '#45494F',
    note: 'Warm slate graphite (#232528) with crisp linen ink (#E6E4DF) and warm brass ochre (#D2AE76) for maximum character legibility.',
    swatches: [
      { name: 'Graphite', hex: '#232528' },
      { name: 'Studio Slate', hex: '#313439' },
      { name: 'Brass Ochre', hex: '#D2AE76' },
      { name: 'Soft Linen', hex: '#E6E4DF' }
    ]
  }
];

export function getEditionByTheme(themeId) {
  return EDITIONS.find((e) => e.theme === themeId) || EDITIONS[0];
}
