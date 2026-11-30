/* ==========================================================================
   COLORATURA — Application State & Persistence Store
   ========================================================================== */

const STORAGE_KEY = 'coloratura_author_canvas_v3';

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialState() {
  const ch1Id = uid('ch');
  const ch2Id = uid('ch');
  const ch3Id = uid('ch');
  const c1 = uid('card');
  const c2 = uid('card');
  const c3 = uid('card');
  const c4 = uid('card');

  const manuscriptId = uid('ms');

  return {
    theme: 'raw-cream', // 'raw-cream' | 'warm-oat' | 'slate-mist' | 'deep-umber'
    paperFinish: 'cotton', // 'cotton' | 'ruled' | 'margin' | 'smooth'
    showFrontispiece: true,
    activeView: 'editor', // 'editor' | 'canvas'
    binderOpen: true,
    sanctuaryOpen: true,
    activeSanctuaryTab: 'muse',
    zenMode: false,
    focusSpotlight: false,
    typewriterMode: false,
    bookIndent: false,
    typography: {
      headingFont: 'Baskervville',
      bodyFont: 'Vollkorn',
      fontSize: 19,
      lineHeight: 1.78,
      measure: 64
    },
    customFonts: [], // { family, category, note } (session FontFace loaded)
    sessionGoal: 750,
    activeManuscriptId: manuscriptId,
    manuscripts: [
      {
        id: manuscriptId,
        title: 'The Salt Glass Conservatory',
        genre: 'Literary Novel',
        activeChapterId: ch1Id,
        scratchpad: 'Phrases caught before waking:\n— "Light pools in the collarbones of the harbor."\n— Remember the scent of dried lilies and cold porcelain in Chapter II.\n— Check whether Mirei speaks first or listens to the tide.',
        darlings: [
          {
            id: uid('darl'),
            text: 'Silence was never empty; it was only a room whose furniture had been woven from water.',
            savedAt: 'Saved excerpt'
          }
        ],
        snapshots: [],
        chapters: [
          {
            id: ch1Id,
            title: 'I. Coloratura at Low Tide',
            subtitle: 'In which the conservatory opens its shutters to the pale morning',
            content: `<div class="block-epigraph">“Everything that glows beneath the surface waits for a quieter ear.”<br>— Field Notes from the Southern Archipelago</div>
<p class="drop-cap">Morning arrived not with sunlight, but with the hushed blush of crushed petals against wet slate. Along the glass eaves of the conservatory, salt crystals held the pale grey sky like tiny lanterns reluctant to go out. Mirei set her teacup beside the unbound manuscript, listening to the distant, unhurried chord of the harbor buoy.</p>
<p>For three winters she had believed a blocked sentence was a locked door. Only this week—watching the tide withdraw over the reef without haste or apology—had she realized stillness was simply part of the phrasing. Even music requires a breath between notes for the resonance to travel.</p>
<div class="scene-break">✦ &nbsp; ✦ &nbsp; ✦</div>
<p>She dipped the nib once, letting a single bead of dark espresso ink settle into the cotton grain of the page. Outside, a fisherman’s skiff drifted across the pale rose water, leaving a thread of silver that lingered long after the hull disappeared.</p>
<blockquote>“Write as though you are listening to a room you have loved for years,” her grandfather had told her. “Never hurry the shadows out of the corners.”</blockquote>
<div class="block-callout"><strong>Author’s Marginalia —</strong> Type <code>/</code> anywhere on a new line for modern blocks (epigraphs, drop caps, poetry stanzas, checklists, scene breaks, tables, or images). Highlight any phrase to summon the floating editorial ribbon, or open the <em>Font Foundry</em> above to preview &amp; download over 38 literary typefaces.</div>`,
            updatedAt: Date.now()
          },
          {
            id: ch2Id,
            title: 'II. The Letter in the Linen Drawer',
            subtitle: 'A memory folded twice, smelling of cedar and rain',
            content: `<p class="drop-cap">Beneath the cedar trays where the dried lily stems rested, Mirei found an envelope sealed only with a dab of muted mauve wax. The handwriting slanted lightly toward the right, unhurried and spare, as though the sender had paused between every clause to watch the rain gather on the veranda.</p>
<div class="block-verse">If the glass fogs before evening,
do not wipe the pane clear—
trace only the shape of the island
and let the mist keep the rest.</div>
<p>She read the stanza twice, feeling the quiet click of an old scene locking into place. Somewhere in the conservatory, a loose shutter sighed against its brass latch.</p>`,
            updatedAt: Date.now() - 3600_000
          },
          {
            id: ch3Id,
            title: 'III. Nocturne for Small Vessels',
            subtitle: 'Notes and fragments waiting for evening light',
            content: `<p>The harbor turned the color of roasted cocoa long before the streetlamps flickered awake. From the stone pier, the water looked deep enough to hold an entire sky of uncounted stars.</p>
<ul class="block-checklist">
  <li class="check-item"><input type="checkbox"><span class="check-text">Introduce the harp-maker’s apprentice at the ferry landing</span></li>
  <li class="check-item"><input type="checkbox"><span class="check-text">Echo the salt-glass motif from Chapter I before the rain begins</span></li>
  <li class="check-item done"><input type="checkbox" checked><span class="check-text">Establish the quiet dusk palette and unhurried dialogue cadence</span></li>
</ul>`,
            updatedAt: Date.now() - 7200_000
          }
        ],
        canvas: {
          panX: 60,
          panY: 40,
          zoom: 1,
          cards: [
            {
              id: c1,
              kind: 'scene',
              title: 'Opening: Low Tide Dawn',
              body: 'Mirei opens the salt-crusted shutters of the conservatory. Establish stillness before the letter arrives.',
              x: 80,
              y: 90
            },
            {
              id: c2,
              kind: 'character',
              title: 'Mirei (Archivist)',
              body: 'Collects soundscapes and forgotten field notebooks. Speaks softly, notices textures before faces. Fears forgetting her grandfather’s voice.',
              x: 430,
              y: 65
            },
            {
              id: c3,
              kind: 'sensory',
              title: 'Coloratura Motifs',
              body: 'Wet slate, dried mauve lily petals, warm porcelain, espresso ink on cotton rag, distant harbor buoy harmonizing with wind.',
              x: 430,
              y: 335
            },
            {
              id: c4,
              kind: 'setting',
              title: 'The Salt Glass Conservatory',
              body: 'A coastal botanical house repurposed into a quiet studio. Glass panes misted by sea spray diffuse daylight into pale blush veil.',
              x: 790,
              y: 180
            }
          ],
          threads: [
            { id: uid('th'), from: c1, to: c2 },
            { id: uid('th'), from: c1, to: c3 },
            { id: uid('th'), from: c2, to: c4 },
            { id: uid('th'), from: c3, to: c4 }
          ]
        }
      }
    ]
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.saveTimer = null;
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.manuscripts) && parsed.manuscripts.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Could not load saved manuscript state:', err);
    }
    return createInitialState();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(changeType = 'update') {
    for (const fn of this.listeners) {
      fn(this.state, changeType);
    }
    this.scheduleSave();
  }

  scheduleSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        const label = document.getElementById('save-status-text');
        if (label) {
          const now = new Date();
          label.textContent = `Saved ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
      } catch (err) {
        console.warn('Save failed (storage full?):', err);
      }
    }, 350);
  }

  getActiveManuscript() {
    return (
      this.state.manuscripts.find((m) => m.id === this.state.activeManuscriptId) ||
      this.state.manuscripts[0]
    );
  }

  getActiveChapter() {
    const ms = this.getActiveManuscript();
    return ms.chapters.find((c) => c.id === ms.activeChapterId) || ms.chapters[0];
  }

  createManuscript(title = 'Untitled Manuscript', genre = 'Short Story') {
    const chId = uid('ch');
    const ms = {
      id: uid('ms'),
      title,
      genre,
      activeChapterId: chId,
      scratchpad: '',
      darlings: [],
      snapshots: [],
      chapters: [
        {
          id: chId,
          title: 'Chapter I',
          subtitle: '',
          content: '<p></p>',
          updatedAt: Date.now()
        }
      ],
      canvas: {
        panX: 60,
        panY: 40,
        zoom: 1,
        cards: [
          {
            id: uid('card'),
            kind: 'scene',
            title: 'Opening Image',
            body: 'What does the reader hear, smell, or notice first?',
            x: 120,
            y: 120
          }
        ],
        threads: []
      }
    };
    this.state.manuscripts.push(ms);
    this.state.activeManuscriptId = ms.id;
    this.emit('manuscript-change');
    return ms;
  }

  addChapter(title = null, initialHtml = '<p></p>') {
    const ms = this.getActiveManuscript();
    const num = ms.chapters.length + 1;
    const ch = {
      id: uid('ch'),
      title: title || `Chapter ${toRoman(num)}`,
      subtitle: '',
      content: initialHtml,
      updatedAt: Date.now()
    };
    ms.chapters.push(ch);
    ms.activeChapterId = ch.id;
    this.emit('chapter-change');
    return ch;
  }

  duplicateChapter(chapterId) {
    const ms = this.getActiveManuscript();
    const idx = ms.chapters.findIndex((c) => c.id === chapterId);
    if (idx === -1) return;
    const orig = ms.chapters[idx];
    const copy = {
      ...orig,
      id: uid('ch'),
      title: `${orig.title} (Draft)`,
      updatedAt: Date.now()
    };
    ms.chapters.splice(idx + 1, 0, copy);
    ms.activeChapterId = copy.id;
    this.emit('chapter-change');
  }

  deleteChapter(chapterId) {
    const ms = this.getActiveManuscript();
    if (ms.chapters.length <= 1) return false;
    const idx = ms.chapters.findIndex((c) => c.id === chapterId);
    if (idx === -1) return false;
    ms.chapters.splice(idx, 1);
    if (ms.activeChapterId === chapterId) {
      ms.activeChapterId = ms.chapters[Math.max(0, idx - 1)].id;
    }
    this.emit('chapter-change');
    return true;
  }

  moveChapter(chapterId, direction) {
    const ms = this.getActiveManuscript();
    const idx = ms.chapters.findIndex((c) => c.id === chapterId);
    const target = idx + direction;
    if (idx === -1 || target < 0 || target >= ms.chapters.length) return;
    const [item] = ms.chapters.splice(idx, 1);
    ms.chapters.splice(target, 0, item);
    this.emit('binder-update');
  }

  saveSnapshot(label = '') {
    const ms = this.getActiveManuscript();
    const ch = this.getActiveChapter();
    const text = stripHtml(ch.content);
    const words = countWords(text);
    const snap = {
      id: uid('snap'),
      chapterId: ch.id,
      chapterTitle: ch.title,
      label: label || `${ch.title} — Snapshot`,
      content: ch.content,
      subtitle: ch.subtitle,
      words,
      createdAt: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    ms.snapshots.unshift(snap);
    if (ms.snapshots.length > 30) ms.snapshots.pop();
    this.emit('snapshots-update');
    return snap;
  }

  restoreSnapshot(snapId) {
    const ms = this.getActiveManuscript();
    const snap = ms.snapshots.find((s) => s.id === snapId);
    if (!snap) return false;
    let ch = ms.chapters.find((c) => c.id === snap.chapterId);
    if (!ch) {
      ch = this.addChapter(snap.chapterTitle, snap.content);
    } else {
      ch.content = snap.content;
      ch.subtitle = snap.subtitle || '';
      ms.activeChapterId = ch.id;
    }
    this.emit('chapter-change');
    return true;
  }
}

export function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  return div.textContent || div.innerText || '';
}

export function countWords(text) {
  const cleaned = (text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function toRoman(num) {
  const map = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out || String(num);
}

export const store = new Store();
