/* ==========================================================================
   COLORATURA — Main Application Orchestrator
   Wires together: Manuscript Binder, Rich Text Editor, Story Canvas,
   Downloadable Font Foundry Studio, Creative Block Sanctuary, Snapshots,
   Export/Import, Theme Switcher, and Keyboard Shortcuts.
   ========================================================================== */

import { store, countWords, stripHtml } from './state.js';
import { EDITIONS, getEditionByTheme } from './editions.js';
import {
  FONT_CATALOG,
  CURATED_PAIRINGS,
  ensureFontLoaded,
  getGoogleFontDownloadUrl,
  downloadFontCssKit,
  registerLocalFontFile
} from './fonts.js';
import { RichEditorController } from './editor.js';
import { StoryCanvasController } from './canvas.js';
import { SanctuaryController } from './sanctuary.js';
import { GeminiCoWriter } from './gemini.js';
import {
  exportAsHtml,
  exportAsMarkdown,
  exportAsPlainText,
  exportAsWordDoc,
  exportAsJsonBackup,
  importManuscriptFile
} from './exporter.js';

let editorCtrl;
let canvasCtrl;
let sanctuaryCtrl;
let geminiCtrl;

// Font Studio local state
let fontTarget = 'body'; // 'body' | 'heading'
let fontCategory = 'all';
let fontSearch = '';
let fontSpecimenText = 'Morning arrived with the hushed blush of crushed petals against wet slate.';

/* --- TOAST FEEDBACK --- */
let toastTimer = null;
export function showToast(message) {
  const rack = document.getElementById('toast-rack');
  if (!rack) return;
  clearTimeout(toastTimer);
  rack.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  rack.appendChild(el);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'opacity 200ms ease, transform 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, 2200);
}

/* --- THEME & TYPOGRAPHY APPLICATION --- */
function applyTheme(themeId) {
  store.state.theme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.setTheme === themeId);
  });
  if (sanctuaryCtrl) sanctuaryCtrl.updateTelemetry();
  store.emit('theme-update');
}

function applyTypography() {
  const t = store.state.typography;
  ensureFontLoaded(t.headingFont);
  ensureFontLoaded(t.bodyFont);

  const root = document.documentElement.style;
  root.setProperty('--font-heading', `'${t.headingFont}', Georgia, serif`);
  root.setProperty('--font-body', `'${t.bodyFont}', Georgia, serif`);
  root.setProperty('--editor-font-size', `${t.fontSize}px`);
  root.setProperty('--editor-line-height', String(t.lineHeight));
  root.setProperty('--editor-measure', `${t.measure}ch`);

  const fontPillName = document.getElementById('ribbon-font-name');
  if (fontPillName) {
    fontPillName.textContent = t.bodyFont;
    fontPillName.style.fontFamily = `'${t.bodyFont}', Georgia, serif`;
  }
  const sizeSel = document.getElementById('ribbon-font-size');
  if (sizeSel) sizeSel.value = String(t.fontSize);
  const lhSel = document.getElementById('ribbon-line-height');
  if (lhSel) lhSel.value = String(t.lineHeight);
  const measureSel = document.getElementById('ribbon-measure');
  if (measureSel) measureSel.value = String(t.measure);

  if (sanctuaryCtrl) sanctuaryCtrl.updateTelemetry();
  if (editorCtrl) {
    editorCtrl.autoResizeTitle();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => editorCtrl.autoResizeTitle());
    }
  }
}

/* --- MANUSCRIPT BINDER RENDERING --- */
function renderBinder() {
  const ms = store.getActiveManuscript();
  const titleInput = document.getElementById('project-title-input');
  const genreSel = document.getElementById('project-genre-select');
  const totalWordsEl = document.getElementById('binder-total-words');
  const msSelect = document.getElementById('manuscript-switcher-select');
  const listEl = document.getElementById('binder-chapter-list');

  if (titleInput && document.activeElement !== titleInput) {
    titleInput.value = ms.title;
  }
  if (genreSel) genreSel.value = ms.genre;

  const totalWords = ms.chapters.reduce((sum, ch) => sum + countWords(stripHtml(ch.content)), 0);
  if (totalWordsEl) totalWordsEl.textContent = `${totalWords.toLocaleString()} words`;

  if (msSelect) {
    msSelect.innerHTML = store.state.manuscripts
      .map((m) => `<option value="${m.id}" ${m.id === ms.id ? 'selected' : ''}>${escapeHtml(m.title)}</option>`)
      .join('');
  }

  if (!listEl) return;
  listEl.innerHTML = `<div class="toc-heading"><span>Contents</span><span>${ms.chapters.length} sections</span></div>`;

  ms.chapters.forEach((ch, idx) => {
    const words = countWords(stripHtml(ch.content));
    const item = document.createElement('div');
    item.className = `chapter-item ${ch.id === ms.activeChapterId ? 'active' : ''}`;
    item.innerHTML = `
      <div class="chapter-row-top">
        <span class="chapter-index">${String(idx + 1).padStart(2, '0')}</span>
        <span class="chapter-name">${escapeHtml(ch.title || 'Untitled Chapter')}</span>
      </div>
      <div class="chapter-row-bottom">
        <span class="chapter-sub">${words.toLocaleString()} words</span>
        <div class="chapter-actions">
          <button type="button" class="chapter-mini-btn" data-ch-act="up" title="Move up">↑</button>
          <button type="button" class="chapter-mini-btn" data-ch-act="down" title="Move down">↓</button>
          <button type="button" class="chapter-mini-btn" data-ch-act="dup" title="Duplicate">⧉</button>
          <button type="button" class="chapter-mini-btn" data-ch-act="del" title="Delete">×</button>
        </div>
      </div>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      ms.activeChapterId = ch.id;
      switchView('editor');
      editorCtrl.renderChapter();
      renderBinder();
      if (isCompactViewport()) {
        store.state.binderOpen = false;
        applyLayoutDrawers();
      }
      store.emit('chapter-select');
    });

    item.querySelector('[data-ch-act="up"]').addEventListener('click', (e) => {
      e.stopPropagation();
      store.moveChapter(ch.id, -1);
      renderBinder();
    });
    item.querySelector('[data-ch-act="down"]').addEventListener('click', (e) => {
      e.stopPropagation();
      store.moveChapter(ch.id, 1);
      renderBinder();
    });
    item.querySelector('[data-ch-act="dup"]').addEventListener('click', (e) => {
      e.stopPropagation();
      store.duplicateChapter(ch.id);
      editorCtrl.renderChapter();
      renderBinder();
      showToast('Chapter draft duplicated');
    });
    item.querySelector('[data-ch-act="del"]').addEventListener('click', (e) => {
      e.stopPropagation();
      if (ms.chapters.length <= 1) {
        showToast('A manuscript keeps at least one chapter');
        return;
      }
      if (window.confirm(`Remove “${ch.title}” from this manuscript?`)) {
        store.deleteChapter(ch.id);
        editorCtrl.renderChapter();
        renderBinder();
        showToast('Chapter removed');
      }
    });

    listEl.appendChild(item);
  });
}

function isCompactViewport() {
  return window.innerWidth <= 1060;
}

/* --- VIEW SWITCHING (THE PAGE VS STORY CANVAS) --- */
function switchView(view) {
  store.state.activeView = view;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  document.getElementById('view-editor').classList.toggle('active', view === 'editor');
  document.getElementById('view-canvas').classList.toggle('active', view === 'canvas');
  document.getElementById('format-ribbon').style.display = view === 'editor' ? 'flex' : 'none';
  if (view === 'canvas' && canvasCtrl) {
    canvasCtrl.render();
  }
  store.emit('view-change');
}

/* --- DRAWERS & ZEN MODE --- */
function applyLayoutDrawers() {
  const binder = document.getElementById('binder-drawer');
  const sanctuary = document.getElementById('sanctuary-drawer');
  const shell = document.getElementById('app-shell');
  const scrim = document.getElementById('drawer-scrim');

  binder.classList.toggle('collapsed', !store.state.binderOpen);
  sanctuary.classList.toggle('collapsed', !store.state.sanctuaryOpen);
  shell.classList.toggle('zen-mode', !!store.state.zenMode);

  if (scrim) {
    const showScrim = isCompactViewport() && !store.state.zenMode && (store.state.binderOpen || store.state.sanctuaryOpen);
    scrim.classList.toggle('visible', showScrim);
  }

  document.getElementById('btn-toggle-binder').classList.toggle('active', store.state.binderOpen);
  document.getElementById('btn-toggle-sanctuary').classList.toggle('active', store.state.sanctuaryOpen);
  document.getElementById('btn-focus-spotlight').classList.toggle('active', store.state.focusSpotlight);
  document.getElementById('btn-typewriter-mode').classList.toggle('active', store.state.typewriterMode);
  document.getElementById('btn-book-indent').classList.toggle('active', store.state.bookIndent);
}

/* --- CURATED PALETTE + FONT EDITIONS --- */
function applyEdition(edition) {
  store.state.theme = edition.theme;
  store.state.typography.headingFont = edition.headingFont;
  store.state.typography.bodyFont = edition.bodyFont;
  applyTheme(edition.theme);
  applyTypography();
  renderSidebarEditions();
  if (document.getElementById('font-modal-backdrop').classList.contains('open')) {
    renderFontStudio();
  }
  store.emit('edition-update');
  showToast(`Applied “${edition.name}” (${edition.headingFont} + ${edition.bodyFont})`);
}

function isEditionActive(ed) {
  return (
    store.state.theme === ed.theme &&
    store.state.typography.headingFont === ed.headingFont &&
    store.state.typography.bodyFont === ed.bodyFont
  );
}

function renderSidebarEditions() {
  const wrap = document.getElementById('sidebar-editions-list');
  if (!wrap) return;
  wrap.innerHTML = EDITIONS.map(
    (ed) => `
    <button type="button" class="sidebar-edition-btn ${isEditionActive(ed) ? 'active' : ''}" data-edition-id="${ed.id}">
      <div class="sidebar-edition-info">
        <strong>${ed.name}</strong>
        <span>${ed.headingFont} + ${ed.bodyFont} · ${ed.grade}</span>
      </div>
      <div class="sidebar-edition-swatches" aria-hidden="true">
        <i style="background:${ed.previewBg};"></i>
        <i style="background:${ed.previewAccent};"></i>
        <i style="background:${ed.previewInk};"></i>
      </div>
    </button>`
  ).join('');

  wrap.querySelectorAll('[data-edition-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ed = EDITIONS.find((e) => e.id === btn.dataset.editionId);
      if (ed) applyEdition(ed);
    });
  });
}

/* --- FONT FOUNDRY STUDIO MODAL --- */
function openFontModal() {
  document.getElementById('font-modal-backdrop').classList.add('open');
  renderFontStudio();
}

function renderFontStudio() {
  const editionsWrap = document.getElementById('modal-editions-grid');
  if (editionsWrap) {
    editionsWrap.innerHTML = EDITIONS.map((ed) => {
      ensureFontLoaded(ed.headingFont);
      ensureFontLoaded(ed.bodyFont);
      const swBars = ed.swatches.map((s) => `<span style="background:${s.hex};" title="${s.name} (${s.hex})"></span>`).join('');
      return `
        <button type="button" class="edition-card ${isEditionActive(ed) ? 'is-active' : ''}" data-modal-edition="${ed.id}" style="background:${ed.previewBg};color:${ed.previewInk};border-color:${ed.previewBorder};">
          <div class="edition-card-top">
            <span class="edition-swatch-bar">${swBars}</span>
            <span class="edition-contrast-tag">${ed.contrast}</span>
          </div>
          <div class="edition-specimen-title" style="font-family:'${ed.headingFont}', Georgia, serif;color:${ed.previewInk};">${ed.name}</div>
          <div class="edition-specimen-sample" style="font-family:'${ed.bodyFont}', Georgia, serif;">${ed.bestFor}</div>
          <div class="edition-meta-line">
            <span>${ed.headingFont} + ${ed.bodyFont}</span>
            <span style="color:${ed.previewAccent};font-weight:700;">${isEditionActive(ed) ? 'Active' : ed.grade}</span>
          </div>
        </button>`;
    }).join('');

    editionsWrap.querySelectorAll('[data-modal-edition]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ed = EDITIONS.find((e) => e.id === btn.dataset.modalEdition);
        if (ed) applyEdition(ed);
      });
    });
  }

  const pairingsWrap = document.getElementById('font-pairings-strip');
  pairingsWrap.innerHTML = CURATED_PAIRINGS.map(
    (p, idx) => `
    <button type="button" class="pairing-card" data-pairing-idx="${idx}">
      <strong>${p.name}</strong>
      <span>${p.heading} + ${p.body} · ${p.vibe}</span>
    </button>`
  ).join('');

  pairingsWrap.querySelectorAll('.pairing-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = CURATED_PAIRINGS[Number(btn.dataset.pairingIdx)];
      store.state.typography.headingFont = p.heading;
      store.state.typography.bodyFont = p.body;
      applyTypography();
      renderFontStudio();
      store.emit('font-update');
      showToast(`Applied “${p.name}” pairing`);
    });
  });

  const allFonts = [...store.state.customFonts, ...FONT_CATALOG];
  const filtered = allFonts.filter((f) => {
    const catOk = fontCategory === 'all' || f.category === fontCategory;
    const q = fontSearch.trim().toLowerCase();
    const searchOk = !q || f.family.toLowerCase().includes(q) || (f.note || '').toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const activeFamily =
    fontTarget === 'heading' ? store.state.typography.headingFont : store.state.typography.bodyFont;

  const grid = document.getElementById('font-studio-grid');
  grid.innerHTML = '';

  filtered.forEach((f) => {
    ensureFontLoaded(f.family);
    const card = document.createElement('article');
    card.className = `font-card ${f.family === activeFamily ? 'is-active' : ''}`;
    const isCustom = f.category === 'custom';
    card.innerHTML = `
      <div class="font-card-head">
        <span class="font-card-name">${escapeHtml(f.family)}</span>
        <span class="font-card-cat">${escapeHtml(f.category)}</span>
      </div>
      <div class="font-card-preview" style="font-family: '${f.family}', Georgia, serif;">
        ${escapeHtml(fontSpecimenText)}
      </div>
      <div class="font-card-note">${escapeHtml(f.note || '')}</div>
      <div class="font-card-actions">
        <button type="button" class="soft-btn ${f.family === activeFamily ? 'primary' : ''}" data-apply-font>
          ${f.family === activeFamily ? 'Active' : `Use for ${fontTarget === 'heading' ? 'Headings' : 'Body'}`}
        </button>
        ${
          isCustom
            ? `<span class="font-card-cat">Local Font</span>`
            : `<div style="display:flex;gap:4px;">
                <a class="font-dl-link" href="${getGoogleFontDownloadUrl(f.family)}" target="_blank" rel="noopener" title="Download full TTF/OTF ZIP from Google Fonts">↓ ZIP</a>
                <button type="button" class="font-dl-link" data-dl-css title="Download @font-face CSS kit">↓ CSS</button>
              </div>`
        }
      </div>
    `;

    card.querySelector('[data-apply-font]').addEventListener('click', () => {
      if (fontTarget === 'heading') {
        store.state.typography.headingFont = f.family;
      } else {
        store.state.typography.bodyFont = f.family;
      }
      applyTypography();
      renderFontStudio();
      store.emit('font-update');
      showToast(`Set ${fontTarget} typeface to ${f.family}`);
    });

    const cssBtn = card.querySelector('[data-dl-css]');
    if (cssBtn) {
      cssBtn.addEventListener('click', () => {
        downloadFontCssKit(f.family);
        showToast(`Downloaded ${f.family} webfont CSS kit`);
      });
    }

    grid.appendChild(card);
  });
}

/* --- SNAPSHOTS / VERSION HISTORY MODAL --- */
function renderSnapshotsModal() {
  const ms = store.getActiveManuscript();
  const list = document.getElementById('snapshots-list');
  if (!ms.snapshots.length) {
    list.innerHTML = `<p class="atelier-card-sub">No snapshots saved yet. Preserve a draft milestone before big structural edits.</p>`;
    return;
  }
  list.innerHTML = ms.snapshots
    .map(
      (s) => `
      <div class="snapshot-item">
        <div class="snapshot-meta">
          <strong>${escapeHtml(s.label)}</strong>
          <span>${s.createdAt} · ${s.words.toLocaleString()} words</span>
        </div>
        <div class="btn-row">
          <button type="button" class="soft-btn" data-restore-snap="${s.id}">Restore</button>
          <button type="button" class="soft-btn" data-delete-snap="${s.id}">Delete</button>
        </div>
      </div>`
    )
    .join('');

  list.querySelectorAll('[data-restore-snap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (store.restoreSnapshot(btn.dataset.restoreSnap)) {
        editorCtrl.renderChapter();
        renderBinder();
        closeAllModals();
        showToast('Draft snapshot restored');
      }
    });
  });

  list.querySelectorAll('[data-delete-snap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ms.snapshots = ms.snapshots.filter((s) => s.id !== btn.dataset.deleteSnap);
      store.emit('snapshots-update');
      renderSnapshotsModal();
    });
  });
}

function closeAllModals() {
  document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
  document.querySelectorAll('.dropdown-panel.open').forEach((d) => d.classList.remove('open'));
}

/* --- POPOVER DROPDOWNS (INK COLOR, HIGHLIGHT, GLYPHS) --- */
function positionAndTogglePopover(triggerEl, panelId) {
  const panel = document.getElementById(panelId);
  const wasOpen = panel.classList.contains('open');
  document.querySelectorAll('.dropdown-panel.open').forEach((d) => d.classList.remove('open'));
  if (wasOpen) return;
  const rect = triggerEl.getBoundingClientRect();
  panel.style.top = `${rect.bottom + 6}px`;
  panel.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - 220))}px`;
  panel.classList.add('open');
}

function escapeHtml(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* --- BOOTSTRAP --- */
function boot() {
  // Apply saved theme & typography immediately
  applyTheme(store.state.theme);
  applyTypography();

  // Initialize controllers
  sanctuaryCtrl = new SanctuaryController({
    onNotify: showToast,
    onInsertPrompt: (text) => {
      switchView('editor');
      editorCtrl.insertHtmlBlock(`<p>${escapeHtml(text)}</p>`);
      showToast('Inserted onto your writing sheet');
    },
    onStartInkFlow: (mins) => {
      switchView('editor');
      editorCtrl.startInkFlow(mins);
    }
  });

  const openGeminiTab = (fromSelection = false) => {
    store.state.sanctuaryOpen = true;
    if (isCompactViewport()) {
      store.state.binderOpen = false;
    }
    store.state.activeSanctuaryTab = 'gemini';
    applyLayoutDrawers();
    document.querySelectorAll('.sanctuary-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.sanctuaryTab === 'gemini');
    });
    document.querySelectorAll('.sanctuary-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'sanctuary-pane-gemini');
    });
    if (geminiCtrl) {
      if (fromSelection) geminiCtrl.captureFromEditor(true);
      else geminiCtrl.captureRecentParagraphs();
    }
    const dirInput = document.getElementById('gemini-instruction-input');
    if (dirInput) dirInput.focus();
  };

  geminiCtrl = new GeminiCoWriter({
    onNotify: showToast,
    onInsertHtml: (html) => {
      switchView('editor');
      editorCtrl.insertAfterSelection(html);
    },
    onReplaceSelection: (html) => {
      switchView('editor');
      editorCtrl.insertHtmlBlock(html);
    },
    onSaveDarling: (text) => sanctuaryCtrl.addDarling(text)
  });

  editorCtrl = new RichEditorController({
    onNotify: showToast,
    onStatsChange: () => {
      sanctuaryCtrl.updateTelemetry();
      renderBinder();
    },
    onSaveDarling: (text) => sanctuaryCtrl.addDarling(text),
    onAskGemini: (fromSelection) => openGeminiTab(fromSelection)
  });

  canvasCtrl = new StoryCanvasController({
    onNotify: showToast,
    onSendToManuscript: (card) => {
      const html = card.body
        ? `<p>${escapeHtml(card.body).replace(/\n/g, '</p><p>')}</p>`
        : '<p><br></p>';
      store.addChapter(card.title || 'Untitled Scene', html);
      switchView('editor');
      editorCtrl.renderChapter();
      renderBinder();
      showToast(`Created chapter “${card.title}” from canvas card`);
    }
  });

  // Initial binder, stationery & drawers (auto-collapse drawers on mobile/tablet so the page is unobstructed)
  if (isCompactViewport()) {
    store.state.binderOpen = false;
    store.state.sanctuaryOpen = false;
  }
  renderBinder();
  renderSidebarEditions();
  applyLayoutDrawers();
  switchView(store.state.activeView || 'editor');

  // Close drawers when tapping scrim or mobile drawer ✕ buttons
  const closeDrawers = () => {
    store.state.binderOpen = false;
    store.state.sanctuaryOpen = false;
    applyLayoutDrawers();
  };
  const scrim = document.getElementById('drawer-scrim');
  if (scrim) scrim.addEventListener('click', closeDrawers);
  document.querySelectorAll('[data-close-drawers]').forEach((btn) => {
    btn.addEventListener('click', closeDrawers);
  });

  // Keep scrim & drawers tidy when rotating phone or resizing browser
  window.addEventListener('resize', () => {
    if (isCompactViewport() && store.state.binderOpen && store.state.sanctuaryOpen) {
      store.state.sanctuaryOpen = false;
    }
    applyLayoutDrawers();
  });

  // Paper Stock Finish (Cotton Rag / Laid Ruled / Margin Ledger / Smooth)
  const applyPaperFinish = (finish) => {
    store.state.paperFinish = finish || 'cotton';
    const sheet = document.getElementById('writing-sheet');
    if (sheet) sheet.setAttribute('data-paper', store.state.paperFinish);
    document.querySelectorAll('[data-paper-finish]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.paperFinish === store.state.paperFinish);
    });
  };
  applyPaperFinish(store.state.paperFinish);
  document.querySelectorAll('[data-paper-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyPaperFinish(btn.dataset.paperFinish);
      store.emit('ui-update');
      showToast(`Paper stock set to ${btn.textContent.trim()}`);
    });
  });

  // Frontispiece Drypoint Engraving toggle
  const applyFrontispiece = () => {
    const plate = document.getElementById('sheet-frontispiece');
    const toggleBtn = document.getElementById('btn-toggle-plate-harmony');
    if (plate) plate.classList.toggle('hidden', !store.state.showFrontispiece);
    if (toggleBtn) toggleBtn.textContent = store.state.showFrontispiece ? 'Hide Frontispiece Plate' : 'Show Frontispiece Plate';
  };
  applyFrontispiece();
  const hidePlateInline = document.getElementById('btn-hide-frontispiece');
  if (hidePlateInline) {
    hidePlateInline.addEventListener('click', () => {
      store.state.showFrontispiece = false;
      applyFrontispiece();
      store.emit('ui-update');
      showToast('Frontispiece tucked away (re-enable in Paper tab)');
    });
  }
  const togglePlateBtn = document.getElementById('btn-toggle-plate-harmony');
  if (togglePlateBtn) {
    togglePlateBtn.addEventListener('click', () => {
      store.state.showFrontispiece = !store.state.showFrontispiece;
      applyFrontispiece();
      store.emit('ui-update');
    });
  }

  // Tactile Silk Bookmark Ribbon -> instant Snapshot!
  const silkBtn = document.getElementById('silk-bookmark-btn');
  if (silkBtn) {
    silkBtn.addEventListener('click', () => {
      silkBtn.classList.add('tugged');
      setTimeout(() => silkBtn.classList.remove('tugged'), 340);
      const snap = store.saveSnapshot();
      showToast(`Bookmarked “${snap.label}” in Snapshots`);
    });
  }

  // --- HEADER & MODE WIRING ---
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme);
      renderSidebarEditions();
      const ed = getEditionByTheme(btn.dataset.setTheme);
      showToast(`Paper shifted to ${ed.name} (${ed.contrast} ${ed.grade})`);
    });
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('btn-toggle-binder').addEventListener('click', () => {
    store.state.binderOpen = !store.state.binderOpen;
    if (isCompactViewport() && store.state.binderOpen) {
      store.state.sanctuaryOpen = false;
    }
    applyLayoutDrawers();
    store.emit('ui-update');
  });

  document.getElementById('btn-toggle-sanctuary').addEventListener('click', () => {
    store.state.sanctuaryOpen = !store.state.sanctuaryOpen;
    if (isCompactViewport() && store.state.sanctuaryOpen) {
      store.state.binderOpen = false;
    }
    applyLayoutDrawers();
    store.emit('ui-update');
  });

  document.getElementById('btn-zen-mode').addEventListener('click', () => {
    store.state.zenMode = !store.state.zenMode;
    applyLayoutDrawers();
    if (store.state.zenMode) showToast('Stillness Mode — press Esc to return');
  });

  document.getElementById('zen-exit-pill').addEventListener('click', () => {
    store.state.zenMode = false;
    applyLayoutDrawers();
  });

  // --- BINDER CONTROLS ---
  document.getElementById('project-title-input').addEventListener('input', (e) => {
    const ms = store.getActiveManuscript();
    ms.title = e.target.value || 'Untitled Manuscript';
    editorCtrl.renderChapter();
    store.emit('binder-update');
  });

  document.getElementById('project-genre-select').addEventListener('change', (e) => {
    store.getActiveManuscript().genre = e.target.value;
    store.emit('binder-update');
  });

  document.getElementById('btn-add-chapter').addEventListener('click', () => {
    store.addChapter();
    switchView('editor');
    editorCtrl.renderChapter();
    renderBinder();
    document.getElementById('sheet-title-input').focus();
    showToast('Fresh chapter added');
  });

  document.getElementById('manuscript-switcher-select').addEventListener('change', (e) => {
    store.state.activeManuscriptId = e.target.value;
    editorCtrl.renderChapter();
    canvasCtrl.render();
    sanctuaryCtrl.renderVault();
    renderBinder();
    store.emit('manuscript-change');
  });

  document.getElementById('btn-new-manuscript').addEventListener('click', () => {
    const title = window.prompt('Name your new story, novel, or piece:', 'Untitled Piece');
    if (title && title.trim()) {
      store.createManuscript(title.trim());
      editorCtrl.renderChapter();
      canvasCtrl.render();
      sanctuaryCtrl.renderVault();
      renderBinder();
      showToast(`Opened new manuscript “${title.trim()}”`);
    }
  });

  // --- RIBBON & BUBBLE BAR COMMANDS ---
  document.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editorCtrl.execCommand(btn.dataset.cmd, btn.dataset.val || null);
    });
  });

  document.getElementById('ribbon-block-style').addEventListener('change', (e) => {
    editorCtrl.execCommand('blockStyle', e.target.value);
    e.target.value = 'p';
  });

  document.getElementById('ribbon-font-size').addEventListener('change', (e) => {
    store.state.typography.fontSize = Number(e.target.value);
    applyTypography();
    store.emit('font-update');
  });

  document.getElementById('ribbon-line-height').addEventListener('change', (e) => {
    store.state.typography.lineHeight = Number(e.target.value);
    applyTypography();
    store.emit('font-update');
  });

  document.getElementById('ribbon-measure').addEventListener('change', (e) => {
    store.state.typography.measure = Number(e.target.value);
    applyTypography();
    store.emit('font-update');
  });

  document.getElementById('btn-focus-spotlight').addEventListener('click', () => {
    store.state.focusSpotlight = !store.state.focusSpotlight;
    editorCtrl.applyEditorModes();
    applyLayoutDrawers();
    store.emit('ui-update');
    showToast(store.state.focusSpotlight ? 'Focus Spotlight illuminating active paragraph' : 'Focus Spotlight off');
  });

  document.getElementById('btn-typewriter-mode').addEventListener('click', () => {
    store.state.typewriterMode = !store.state.typewriterMode;
    applyLayoutDrawers();
    store.emit('ui-update');
    showToast(store.state.typewriterMode ? 'Typewriter Carriage scrolling on' : 'Typewriter Carriage off');
  });

  document.getElementById('btn-book-indent').addEventListener('click', () => {
    store.state.bookIndent = !store.state.bookIndent;
    editorCtrl.applyEditorModes();
    applyLayoutDrawers();
    store.emit('ui-update');
    showToast(store.state.bookIndent ? 'Classic book paragraph indentation enabled' : 'Modern block spacing enabled');
  });

  document.getElementById('btn-find-replace').addEventListener('click', () => {
    editorCtrl.toggleFindBar();
  });

  document.getElementById('inkflow-stop-btn').addEventListener('click', () => {
    editorCtrl.stopInkFlow(false);
  });

  // Popover triggers
  document.getElementById('btn-ink-color-pop').addEventListener('click', (e) => {
    e.stopPropagation();
    positionAndTogglePopover(e.currentTarget, 'popover-ink-color');
  });
  document.getElementById('btn-highlight-pop').addEventListener('click', (e) => {
    e.stopPropagation();
    positionAndTogglePopover(e.currentTarget, 'popover-highlight');
  });
  document.getElementById('btn-glyph-pop').addEventListener('click', (e) => {
    e.stopPropagation();
    positionAndTogglePopover(e.currentTarget, 'popover-glyphs');
  });

  document.querySelectorAll('[data-ink-swatch]').forEach((sw) => {
    sw.addEventListener('click', () => {
      editorCtrl.execCommand('foreColor', sw.dataset.inkSwatch);
      document.getElementById('popover-ink-color').classList.remove('open');
    });
  });

  document.querySelectorAll('[data-hl-swatch]').forEach((sw) => {
    sw.addEventListener('click', () => {
      editorCtrl.execCommand('highlight', sw.dataset.hlSwatch);
      document.getElementById('popover-highlight').classList.remove('open');
    });
  });

  document.querySelectorAll('[data-glyph]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editorCtrl.execCommand('glyph', btn.dataset.glyph);
      document.getElementById('popover-glyphs').classList.remove('open');
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.dropdown-panel') && !e.target.closest('.popover-anchor')) {
      document.querySelectorAll('.dropdown-panel.open').forEach((d) => d.classList.remove('open'));
    }
  });

  // --- FONT STUDIO MODAL ---
  document.getElementById('btn-open-font-studio').addEventListener('click', openFontModal);
  document.getElementById('btn-header-fonts').addEventListener('click', openFontModal);

  document.querySelectorAll('.font-target-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      fontTarget = btn.dataset.fontTarget;
      document.querySelectorAll('.font-target-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderFontStudio();
    });
  });

  document.querySelectorAll('[data-font-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      fontCategory = chip.dataset.fontCat;
      document.querySelectorAll('[data-font-cat]').forEach((c) => c.classList.toggle('active', c === chip));
      renderFontStudio();
    });
  });

  document.getElementById('font-search-input').addEventListener('input', (e) => {
    fontSearch = e.target.value;
    renderFontStudio();
  });

  document.getElementById('font-specimen-input').addEventListener('input', (e) => {
    fontSpecimenText = e.target.value || 'The quick brown fox writes quietly beneath the lantern.';
    renderFontStudio();
  });

  document.getElementById('local-font-upload').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const entry = await registerLocalFontFile(file);
      store.state.customFonts.unshift(entry);
      if (fontTarget === 'heading') store.state.typography.headingFont = entry.family;
      else store.state.typography.bodyFont = entry.family;
      applyTypography();
      renderFontStudio();
      showToast(`Imported local typeface “${entry.family}”`);
    } catch (err) {
      showToast('Could not load that font file — try .ttf, .otf, .woff, or .woff2');
    }
    e.target.value = '';
  });

  // --- SNAPSHOTS MODAL ---
  document.getElementById('btn-open-snapshots').addEventListener('click', () => {
    document.getElementById('snapshots-modal-backdrop').classList.add('open');
    renderSnapshotsModal();
  });

  document.getElementById('btn-create-snapshot').addEventListener('click', () => {
    const labelInput = document.getElementById('snapshot-label-input');
    const snap = store.saveSnapshot(labelInput.value.trim());
    labelInput.value = '';
    renderSnapshotsModal();
    showToast(`Saved snapshot “${snap.label}”`);
  });

  // --- EXPORT / IMPORT MODAL ---
  document.getElementById('btn-open-export').addEventListener('click', () => {
    document.getElementById('export-modal-backdrop').classList.add('open');
  });

  document.getElementById('exp-html').addEventListener('click', () => {
    exportAsHtml();
    showToast('Exported typeset HTML book');
  });
  document.getElementById('exp-md').addEventListener('click', () => {
    exportAsMarkdown();
    showToast('Exported Markdown (.md)');
  });
  document.getElementById('exp-txt').addEventListener('click', () => {
    exportAsPlainText();
    showToast('Exported Plain Text (.txt)');
  });
  document.getElementById('exp-doc').addEventListener('click', () => {
    exportAsWordDoc();
    showToast('Exported Word Manuscript (.doc)');
  });
  document.getElementById('exp-json').addEventListener('click', () => {
    exportAsJsonBackup();
    showToast('Exported full Coloratura JSON archive');
  });
  document.getElementById('exp-print').addEventListener('click', () => {
    closeAllModals();
    setTimeout(() => window.print(), 180);
  });

  document.getElementById('import-file-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const msg = await importManuscriptFile(file);
      editorCtrl.renderChapter();
      canvasCtrl.render();
      sanctuaryCtrl.renderVault();
      renderBinder();
      closeAllModals();
      showToast(msg);
    } catch {
      showToast('Could not import file — supported formats: .md, .txt, .json');
    }
    e.target.value = '';
  });

  // Modal close handlers
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeAllModals();
    });
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.querySelector('.modal-backdrop.open')) {
        closeAllModals();
      } else if (store.state.zenMode) {
        store.state.zenMode = false;
        applyLayoutDrawers();
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      if (store.state.activeView === 'editor') {
        e.preventDefault();
        editorCtrl.toggleFindBar();
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      store.saveSnapshot();
      showToast('Snapshot saved to draft history');
    }
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'z') {
      // keep redo natural, no hijack
    }
  });
}

document.addEventListener('DOMContentLoaded', boot);
