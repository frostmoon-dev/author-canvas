/* ==========================================================================
   COLORATURA — Modern Rich Text Editor Engine
   Supports:
   - Classic & Modern Rich Text commands (headings, inline, colors, highlights,
     small caps, superscript/subscript, alignment, lists, checklists, tables,
     links, images, footnotes, typographic glyphs)
   - Literary blocks (Drop Cap, Epigraph, Pull Quote, Author Callout, Poetry
     Stanza, Screenplay Dialogue, Ornamental Scene Breaks)
   - Modern Slash Command Palette (/) with keyboard navigation & live filter
   - Floating Selection Bubble Toolbar
   - Live Markdown & Smart Punctuation auto-shortcuts (-- -> —, ... -> …)
   - Focus Spotlight, Typewriter Scrolling, and Ink Flow (No-Backspace Ritual)
   - Find & Replace
   ========================================================================== */

import { store, countWords, stripHtml } from './state.js';

export const SLASH_COMMANDS = [
  { id: 'ai', icon: '✦', title: 'Write with AI', desc: 'DeepSeek, Claude, ChatGPT, OpenRouter, Ollama…', keywords: 'ai deepseek claude chatgpt gpt openrouter groq ollama gemini write continue unblock muse' },
  { id: 'h1', icon: 'H1', title: 'Chapter Heading', desc: 'Large display section heading', keywords: 'heading title h1 chapter' },
  { id: 'h2', icon: 'H2', title: 'Section Heading', desc: 'Medium sub-chapter heading', keywords: 'heading h2 section' },
  { id: 'h3', icon: 'H3', title: 'Scene Heading', desc: 'Quiet scene transition header', keywords: 'heading h3 scene' },
  { id: 'p', icon: '¶', title: 'Body Paragraph', desc: 'Standard literary prose block', keywords: 'paragraph text body' },
  { id: 'dropcap', icon: 'A', title: 'Drop Cap Paragraph', desc: 'Editorial opening letter', keywords: 'drop cap first letter book' },
  { id: 'quote', icon: '“', title: 'Pull Quote', desc: 'Indented italic literary quote', keywords: 'blockquote quote pull' },
  { id: 'epigraph', icon: '❞', title: 'Literary Epigraph', desc: 'Right-aligned opening motto', keywords: 'epigraph motto quote' },
  { id: 'callout', icon: '✎', title: 'Author Marginalia', desc: 'Tinted editorial note box', keywords: 'callout note aside marginalia' },
  { id: 'verse', icon: '❧', title: 'Poetry / Verse Stanza', desc: 'Preserves line breaks & rhythm', keywords: 'poetry verse stanza lyrics' },
  { id: 'dialogue', icon: '◈', title: 'Screenplay / Dialogue', desc: 'Monospace script block', keywords: 'script screenplay dialogue' },
  { id: 'scenebreak', icon: '✦', title: 'Ornamental Scene Break', desc: 'Three centered fleurons (✦ ✦ ✦)', keywords: 'break divider scene stars hr' },
  { id: 'ul', icon: '•', title: 'Bulleted List', desc: 'Unordered notes or beats', keywords: 'bullet list ul' },
  { id: 'ol', icon: '1.', title: 'Numbered List', desc: 'Sequential outline or steps', keywords: 'numbered list ol' },
  { id: 'checklist', icon: '☑', title: 'Revision Checklist', desc: 'Interactive editorial tasks', keywords: 'todo check task checklist' },
  { id: 'table', icon: '⊞', title: 'Editorial Table', desc: 'Clean 3×3 story grid or timeline', keywords: 'table grid timeline' },
  { id: 'code', icon: '</>', title: 'Monospace Fragment', desc: 'Preformatted text or letter', keywords: 'code mono preformatted' },
  { id: 'image', icon: '▣', title: 'Inline Figure / Image', desc: 'Upload or link mood imagery', keywords: 'image photo picture figure' },
  { id: 'footnote', icon: '¹', title: 'Footnote Marker', desc: 'Superscript reference annotation', keywords: 'footnote citation note' }
];

export class RichEditorController {
  constructor({ onNotify, onStatsChange, onSaveDarling, onAskAi }) {
    this.onNotify = onNotify;
    this.onStatsChange = onStatsChange;
    this.onSaveDarling = onSaveDarling;
    this.onAskAi = onAskAi;

    this.surface = document.getElementById('editor-surface');
    this.viewport = document.getElementById('editor-scroll-viewport');
    this.titleInput = document.getElementById('sheet-title-input');
    this.subtitleInput = document.getElementById('sheet-subtitle-input');
    this.kickerEl = document.getElementById('sheet-chapter-kicker');
    this.bubbleBar = document.getElementById('bubble-toolbar');
    this.slashMenu = document.getElementById('slash-menu');
    this.findBar = document.getElementById('find-bar');
    this.imageFileInput = document.getElementById('inline-image-upload');

    this.savedRange = null;
    this.slashOpen = false;
    this.slashQuery = '';
    this.slashSelectedIdx = 0;
    this.slashAnchorNode = null;
    this.slashStartOffset = 0;

    // Ink Flow ritual state
    this.inkFlowActive = false;
    this.inkFlowTimer = null;
    this.inkFlowRemaining = 0;
    this.inkFlowStartWords = 0;

    this.initEvents();
    this.renderChapter();
  }

  initEvents() {
    // Chapter title & subtitle live binding
    this.titleInput.addEventListener('input', () => {
      const ch = store.getActiveChapter();
      ch.title = this.titleInput.value || 'Untitled Chapter';
      ch.updatedAt = Date.now();
      this.autoResizeTitle();
      store.emit('binder-update');
    });

    this.subtitleInput.addEventListener('input', () => {
      const ch = store.getActiveChapter();
      ch.subtitle = this.subtitleInput.value;
      ch.updatedAt = Date.now();
      store.emit('content-update');
    });

    // Core surface input
    this.surface.addEventListener('input', () => {
      this.lastActionWasCommand = false;
      this.syncChapterContent();
      this.checkMarkdownShortcuts();
      this.checkSlashTrigger();
      this.updateActiveBlock();
      if (store.state.typewriterMode) {
        this.centerCaretVertically();
      }
    });

    // Interactive checkboxes inside contenteditable
    this.surface.addEventListener('change', (e) => {
      if (e.target.matches('input[type="checkbox"]')) {
        const li = e.target.closest('.check-item');
        if (li) {
          li.classList.toggle('done', e.target.checked);
          if (e.target.checked) e.target.setAttribute('checked', 'checked');
          else e.target.removeAttribute('checked');
          this.syncChapterContent();
        }
      }
    });

    // Keyboard shortcuts, Slash menu navigation, and Ink Flow guard
    this.surface.addEventListener('keydown', (e) => {
      // Ink Flow (No-Backspace Freewrite Ritual)
      if (this.inkFlowActive && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        return;
      }

      // Keyboard Undo / Redo after formatting commands (e.g., Slate highlight toggle)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && this.lastActionWasCommand) {
        e.preventDefault();
        if (e.shiftKey) this.performRedo();
        else this.performUndo();
        return;
      }

      // Slash Menu keyboard navigation
      if (this.slashOpen) {
        const filtered = this.getFilteredSlashCommands();
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.slashSelectedIdx = (this.slashSelectedIdx + 1) % Math.max(1, filtered.length);
          this.renderSlashMenu();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.slashSelectedIdx = (this.slashSelectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
          this.renderSlashMenu();
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (filtered[this.slashSelectedIdx]) {
            this.executeSlashCommand(filtered[this.slashSelectedIdx].id);
          }
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeSlashMenu();
          return;
        }
      }

      // Checklist Enter creates a new check item cleanly
      if (e.key === 'Enter') {
        const sel = window.getSelection();
        const checkItem = sel?.anchorNode?.parentElement?.closest?.('.check-item');
        if (checkItem) {
          e.preventDefault();
          const newLi = document.createElement('li');
          newLi.className = 'check-item';
          newLi.innerHTML = `<input type="checkbox"><span class="check-text">&nbsp;</span>`;
          checkItem.after(newLi);
          const span = newLi.querySelector('.check-text');
          this.placeCaretInside(span, true);
          this.syncChapterContent();
          return;
        }
      }

      // Tab indentation inside editor
      if (e.key === 'Tab') {
        e.preventDefault();
        document.execCommand(e.shiftKey ? 'outdent' : 'indent');
        this.syncChapterContent();
      }
    });

    // Selection changes -> Bubble toolbar + active block spotlight + ribbon active state
    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      if (!this.surface.contains(sel.anchorNode)) {
        this.hideBubbleToolbar();
        return;
      }
      this.savedRange = sel.getRangeAt(0).cloneRange();
      this.updateActiveBlock();
      this.updateRibbonActiveStates();
      if (!sel.isCollapsed && sel.toString().trim().length > 0) {
        this.showBubbleToolbar(sel);
      } else {
        this.hideBubbleToolbar();
      }
    });

    // Save range before clicking toolbar buttons
    document.querySelectorAll('.format-ribbon button, .bubble-toolbar button, .dropdown-panel button').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });
    });

    // Close slash menu / bubble bar on outside click
    document.addEventListener('click', (e) => {
      if (this.slashOpen && !this.slashMenu.contains(e.target) && e.target !== this.surface) {
        this.closeSlashMenu();
      }
    });

    // Inline image upload handler
    this.imageFileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.restoreSelection();
        this.insertHtmlBlock(
          `<figure class="editor-figure" contenteditable="false"><img src="${reader.result}" alt="${file.name}"><figcaption contenteditable="true">Caption or scene note…</figcaption></figure><p><br></p>`
        );
        this.onNotify('Figure placed on the page');
      };
      reader.readAsDataURL(file);
      this.imageFileInput.value = '';
    });

    // Re-measure chapter title height once custom webfonts settle or whenever its width changes
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.autoResizeTitle());
    }
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.autoResizeTitle());
      ro.observe(this.titleInput);
    }
    window.addEventListener('resize', () => this.autoResizeTitle());

    // Find & Replace events
    this.initFindReplace();
  }

  renderChapter() {
    const ms = store.getActiveManuscript();
    const ch = store.getActiveChapter();
    const chIdx = ms.chapters.findIndex((c) => c.id === ch.id) + 1;

    if (this.kickerEl) this.kickerEl.textContent = `Fol. ${String(chIdx).padStart(2, '0')} / ${String(ms.chapters.length).padStart(2, '0')}`;
    const folioCenter = document.getElementById('folio-running-center');
    if (folioCenter) folioCenter.textContent = ms.title || 'Untitled Manuscript';
    const folioPage = document.getElementById('folio-page-num');
    const words = countWords(stripHtml(ch.content));
    if (folioPage) folioPage.textContent = `p. ${String(Math.max(1, Math.ceil(words / 250))).padStart(2, '0')}`;

    this.titleInput.value = ch.title;
    this.subtitleInput.value = ch.subtitle || '';
    this.surface.innerHTML = ch.content || '<p><br></p>';
    this.autoResizeTitle();
    this.applyEditorModes();
    this.onStatsChange();
  }

  autoResizeTitle() {
    if (!this.titleInput || this.titleInput.offsetWidth < 80) return;
    this.titleInput.style.height = '0px';
    this.titleInput.style.height = `${this.titleInput.scrollHeight}px`;
  }

  applyEditorModes() {
    this.surface.classList.toggle('focus-spotlight', !!store.state.focusSpotlight);
    this.surface.classList.toggle('book-indent', !!store.state.bookIndent);
    if (store.state.focusSpotlight) {
      this.updateActiveBlock();
    }
  }

  syncChapterContent() {
    const ch = store.getActiveChapter();
    ch.content = this.surface.innerHTML;
    ch.updatedAt = Date.now();
    store.emit('content-update');
    this.onStatsChange();
  }

  restoreSelection() {
    this.surface.focus();
    if (this.savedRange) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(this.savedRange);
    }
  }

  placeCaretInside(el, atEnd = true) {
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(!atEnd);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    this.savedRange = range.cloneRange();
  }

  /* --- FORMATTING COMMANDS --- */
  execCommand(cmd, value = null) {
    if (cmd === 'undo') {
      this.performUndo();
      return;
    }
    if (cmd === 'redo') {
      this.performRedo();
      return;
    }

    this.pushUndoState();
    this.restoreSelection();
    switch (cmd) {
      case 'bold':
      case 'italic':
      case 'underline':
      case 'strikeThrough':
      case 'superscript':
      case 'subscript':
      case 'justifyLeft':
      case 'justifyCenter':
      case 'justifyRight':
      case 'justifyFull':
      case 'insertUnorderedList':
      case 'insertOrderedList':
      case 'indent':
      case 'outdent':
        document.execCommand(cmd, false, value);
        break;
      case 'removeFormat':
        document.execCommand('removeFormat', false, null);
        this.clearHighlightFromSelection();
        break;
      case 'foreColor':
        document.execCommand('foreColor', false, value);
        break;
      case 'highlight':
        this.applyHighlight(value);
        break;
      case 'smallCaps':
        this.wrapSelectionWithClass('span', 'small-caps');
        break;
      case 'inlineCode':
        this.wrapSelectionTag('code');
        break;
      case 'link': {
        const url = window.prompt('Enter URL (e.g. https://…):', 'https://');
        if (url && url.trim() && url !== 'https://') {
          document.execCommand('createLink', false, url.trim());
        }
        break;
      }
      case 'blockStyle':
        this.applyBlockStyle(value);
        break;
      case 'dropCap':
        this.toggleCurrentBlockClass('drop-cap');
        break;
      case 'sceneBreak':
        this.insertHtmlBlock('<div class="scene-break" contenteditable="false">✦ &nbsp; ✦ &nbsp; ✦</div><p><br></p>');
        break;
      case 'checklist':
        this.insertHtmlBlock('<ul class="block-checklist"><li class="check-item"><input type="checkbox"><span class="check-text">Revision note or scene beat…</span></li></ul><p><br></p>');
        break;
      case 'table':
        this.insertHtmlBlock('<table><thead><tr><th>Scene / Thread</th><th>Character Focus</th><th>Sensory Anchor</th></tr></thead><tbody><tr><td>Opening beat</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>Turning point</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p><br></p>');
        break;
      case 'image':
        this.imageFileInput.click();
        return;
      case 'footnote': {
        const note = window.prompt('Footnote or margin reference text:');
        if (note && note.trim()) {
          const count = this.surface.querySelectorAll('.footnote-ref').length + 1;
          document.execCommand(
            'insertHTML',
            false,
            `<sup class="footnote-ref" title="${note.replace(/"/g, '&quot;')}">[${count}]</sup>&nbsp;`
          );
        }
        break;
      }
      case 'glyph':
        document.execCommand('insertText', false, value);
        break;
      case 'saveDarling': {
        const selText = window.getSelection()?.toString()?.trim();
        if (selText) {
          this.onSaveDarling(selText);
        } else {
          this.onNotify('Highlight a sentence first to shelter it in your Darlings Vault');
        }
        return;
      }
      case 'askAi':
        if (this.onAskAi) this.onAskAi(true);
        return;
      default:
        break;
    }
    this.lastActionWasCommand = true;
    this.syncChapterContent();
    this.updateRibbonActiveStates();
  }

  pushUndoState() {
    if (!this.undoStack) this.undoStack = [];
    if (!this.redoStack) this.redoStack = [];
    const current = this.surface.innerHTML;
    if (this.undoStack[this.undoStack.length - 1] !== current) {
      this.undoStack.push(current);
      if (this.undoStack.length > 80) this.undoStack.shift();
    }
    this.redoStack = [];
  }

  performUndo() {
    this.surface.focus();
    const before = this.surface.innerHTML;
    if (this.undoStack && this.undoStack.length) {
      if (!this.redoStack) this.redoStack = [];
      this.redoStack.push(before);
      this.surface.innerHTML = this.undoStack.pop();
    } else {
      document.execCommand('undo', false, null);
    }
    this.syncChapterContent();
    this.updateRibbonActiveStates();
  }

  performRedo() {
    this.surface.focus();
    const before = this.surface.innerHTML;
    if (this.redoStack && this.redoStack.length) {
      if (!this.undoStack) this.undoStack = [];
      this.undoStack.push(before);
      this.surface.innerHTML = this.redoStack.pop();
    } else {
      document.execCommand('redo', false, null);
    }
    this.syncChapterContent();
    this.updateRibbonActiveStates();
  }

  isVisibleBg(bg) {
    if (!bg) return false;
    const norm = bg.replace(/\s+/g, '').toLowerCase();
    return norm !== 'transparent' && norm !== 'rgba(0,0,0,0)' && norm !== 'initial' && norm !== 'inherit' && norm !== 'none';
  }

  getActiveHighlightColor() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);

    const checkAncestors = (startNode) => {
      let node = startNode && startNode.nodeType === Node.TEXT_NODE ? startNode.parentElement : startNode;
      while (node && node !== this.surface) {
        if (node.tagName === 'MARK') return node.style?.backgroundColor || 'mark';
        if (this.isVisibleBg(node.style?.backgroundColor)) {
          return node.style.backgroundColor;
        }
        node = node.parentElement;
      }
      return null;
    };

    const ancHit = checkAncestors(range.startContainer) || checkAncestors(range.endContainer);
    if (ancHit) return ancHit;

    if (!range.collapsed) {
      const candidates = this.surface.querySelectorAll('mark, [style*="background"]');
      for (const el of candidates) {
        if (range.intersectsNode(el)) {
          if (el.tagName === 'MARK' || this.isVisibleBg(el.style?.backgroundColor)) {
            return el.style?.backgroundColor || 'mark';
          }
        }
      }
    }
    return null;
  }

  clearHighlightFromSelection() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);

    // Collect every highlighted ancestor (walk ALL the way to surface, no early break)
    const toClean = new Set();
    const collectAncestors = (startNode) => {
      let node = startNode && startNode.nodeType === Node.TEXT_NODE ? startNode.parentElement : startNode;
      while (node && node !== this.surface) {
        if (node.tagName === 'MARK' || node.style?.backgroundColor) {
          toClean.add(node);
        }
        node = node.parentElement;
      }
    };
    collectAncestors(range.startContainer);
    collectAncestors(range.endContainer);
    collectAncestors(range.commonAncestorContainer);

    // Also collect every highlighted element intersecting the selection range
    this.surface.querySelectorAll('mark, [style*="background"]').forEach((el) => {
      try {
        if (range.intersectsNode(el)) toClean.add(el);
      } catch {
        // ignore detached nodes
      }
    });

    // Preserve text markers to restore selection cleanly after unwrapping
    const startNode = range.startContainer;
    const startOffset = range.startOffset;
    const endNode = range.endContainer;
    const endOffset = range.endOffset;

    toClean.forEach((el) => {
      if (!el.isConnected) return;
      if (el.tagName === 'MARK') {
        this.unwrapElement(el);
      } else {
        el.style.removeProperty('background-color');
        if (!el.getAttribute('style')?.trim()) {
          el.removeAttribute('style');
        }
        if (el.tagName === 'SPAN' && !el.attributes.length) {
          this.unwrapElement(el);
        }
      }
    });

    // Restore selection onto the exact text nodes
    try {
      if (startNode.isConnected && endNode.isConnected) {
        const nextRange = document.createRange();
        nextRange.setStart(startNode, Math.min(startOffset, startNode.length ?? startNode.childNodes.length));
        nextRange.setEnd(endNode, Math.min(endOffset, endNode.length ?? endNode.childNodes.length));
        sel.removeAllRanges();
        sel.addRange(nextRange);
        this.savedRange = nextRange.cloneRange();
      }
    } catch {
      // ignore if browser collapsed node
    }
  }

  unwrapElement(el) {
    const parent = el.parentNode;
    if (!parent) return;
    while (el.firstChild) {
      parent.insertBefore(el.firstChild, el);
    }
    parent.removeChild(el);
  }

  applyHighlight(colorCss) {
    const activeBg = this.getActiveHighlightColor();
    // Clicking clear ('transparent') OR clicking Slate on already-highlighted text toggles it OFF
    if (!colorCss || colorCss === 'transparent' || activeBg) {
      this.clearHighlightFromSelection();
      // If user explicitly picked a DIFFERENT non-transparent color from the popover, apply the new wash
      if (
        colorCss &&
        colorCss !== 'transparent' &&
        activeBg &&
        activeBg.replace(/\s+/g, '') !== colorCss.replace(/\s+/g, '') &&
        colorCss !== 'rgba(133, 141, 160, 0.34)'
      ) {
        document.execCommand('hiliteColor', false, colorCss);
      }
      return;
    }
    document.execCommand('hiliteColor', false, colorCss);
    const sel = window.getSelection();
    if (sel && sel.rangeCount) {
      this.savedRange = sel.getRangeAt(0).cloneRange();
    }
  }

  wrapSelectionWithClass(tag, className) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const text = sel.toString();
    document.execCommand('insertHTML', false, `<${tag} class="${className}">${this.escapeHtml(text)}</${tag}>`);
  }

  wrapSelectionTag(tag) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const text = sel.toString();
    document.execCommand('insertHTML', false, `<${tag}>${this.escapeHtml(text)}</${tag}>`);
  }

  applyBlockStyle(style) {
    if (['p', 'h1', 'h2', 'h3', 'blockquote', 'pre'].includes(style)) {
      document.execCommand('formatBlock', false, `<${style}>`);
      return;
    }
    if (style === 'epigraph') {
      this.insertHtmlBlock('<div class="block-epigraph">“Your opening epigraph or quiet dedication…”<br>— Attribution</div><p><br></p>');
    } else if (style === 'callout') {
      this.insertHtmlBlock('<div class="block-callout"><strong>Author’s Note —</strong> Draft thought, pacing cue, or research reminder.</div><p><br></p>');
    } else if (style === 'verse') {
      this.insertHtmlBlock('<div class="block-verse">First line of the stanza,\nsecond line resting gently below…</div><p><br></p>');
    } else if (style === 'dialogue') {
      this.insertHtmlBlock('<div class="block-dialogue">CHARACTER NAME<br>(quietly)<br>Line of dialogue…</div><p><br></p>');
    }
  }

  toggleCurrentBlockClass(cls) {
    const block = this.getActiveTopBlock();
    if (block) {
      block.classList.toggle(cls);
    }
  }

  insertHtmlBlock(html) {
    this.pushUndoState();
    this.restoreSelection();
    document.execCommand('insertHTML', false, html);
    this.lastActionWasCommand = true;
    this.syncChapterContent();
  }

  insertAfterSelection(html) {
    this.pushUndoState();
    this.restoreSelection();
    const block = this.getActiveTopBlock();
    if (block && block.parentElement === this.surface) {
      block.insertAdjacentHTML('afterend', html);
    } else {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed) {
        const r = sel.getRangeAt(0).cloneRange();
        r.collapse(false);
        sel.removeAllRanges();
        sel.addRange(r);
        this.savedRange = r.cloneRange();
      }
      document.execCommand('insertHTML', false, html);
    }
    this.lastActionWasCommand = true;
    this.syncChapterContent();
  }

  /* --- LIVE MARKDOWN & SMART TYPOGRAPHY SHORTCUTS --- */
  checkMarkdownShortcuts() {
    const sel = window.getSelection();
    if (!sel || !sel.isCollapsed || !sel.anchorNode) return;
    const node = sel.anchorNode;
    if (node.nodeType !== Node.TEXT_NODE) return;
    const text = node.textContent;
    const offset = sel.anchorOffset;
    const before = text.slice(0, offset);

    // Smart Em-dash (--) and Ellipsis (...)
    if (before.endsWith('--') && !before.endsWith('---')) {
      const next = text.slice(0, offset - 2) + '—' + text.slice(offset);
      node.textContent = next;
      this.setCaretOffset(node, offset - 1);
      return;
    }
    if (before.endsWith('...')) {
      const next = text.slice(0, offset - 3) + '…' + text.slice(offset);
      node.textContent = next;
      this.setCaretOffset(node, offset - 2);
      return;
    }

    // Block-level markdown prefixes at start of line
    const block = this.getActiveTopBlock();
    if (!block) return;
    const blockText = block.textContent;
    if (blockText === '# ') {
      block.textContent = '';
      document.execCommand('formatBlock', false, '<h1>');
    } else if (blockText === '## ') {
      block.textContent = '';
      document.execCommand('formatBlock', false, '<h2>');
    } else if (blockText === '### ') {
      block.textContent = '';
      document.execCommand('formatBlock', false, '<h3>');
    } else if (blockText === '> ') {
      block.textContent = '';
      document.execCommand('formatBlock', false, '<blockquote>');
    } else if (blockText === '- ' || blockText === '* ') {
      block.textContent = '';
      document.execCommand('insertUnorderedList');
    } else if (blockText === '1. ') {
      block.textContent = '';
      document.execCommand('insertOrderedList');
    } else if (blockText === '---') {
      block.outerHTML = '<div class="scene-break" contenteditable="false">✦ &nbsp; ✦ &nbsp; ✦</div><p><br></p>';
      this.syncChapterContent();
    }
  }

  setCaretOffset(textNode, offset) {
    const range = document.createRange();
    range.setStart(textNode, Math.max(0, Math.min(offset, textNode.textContent.length)));
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  /* --- MODERN SLASH COMMAND PALETTE (/) --- */
  checkSlashTrigger() {
    const sel = window.getSelection();
    if (!sel || !sel.isCollapsed || !sel.anchorNode || sel.anchorNode.nodeType !== Node.TEXT_NODE) {
      this.closeSlashMenu();
      return;
    }
    const text = sel.anchorNode.textContent.slice(0, sel.anchorOffset);
    const match = text.match(/(?:^|\s)\/([a-z0-9]*)$/i);
    if (!match) {
      this.closeSlashMenu();
      return;
    }
    this.slashAnchorNode = sel.anchorNode;
    this.slashStartOffset = sel.anchorOffset - match[1].length - 1;
    this.slashQuery = match[1].toLowerCase();
    this.slashSelectedIdx = 0;
    this.openSlashMenu();
  }

  getFilteredSlashCommands() {
    if (!this.slashQuery) return SLASH_COMMANDS;
    return SLASH_COMMANDS.filter(
      (c) =>
        c.title.toLowerCase().includes(this.slashQuery) ||
        c.keywords.includes(this.slashQuery) ||
        c.id.includes(this.slashQuery)
    );
  }

  openSlashMenu() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const menuWidth = 286;
    const menuHeight = 320;
    let left = Math.min(rect.left, window.innerWidth - menuWidth - 16);
    let top = rect.bottom + 8;
    if (top + menuHeight > window.innerHeight - 20) {
      top = Math.max(16, rect.top - menuHeight - 8);
    }
    this.slashMenu.style.left = `${Math.max(12, left)}px`;
    this.slashMenu.style.top = `${top}px`;
    this.slashOpen = true;
    this.slashMenu.classList.add('open');
    this.renderSlashMenu();
  }

  renderSlashMenu() {
    const items = this.getFilteredSlashCommands();
    if (!items.length) {
      this.slashMenu.innerHTML = `<div class="slash-menu-head">No matching blocks</div>`;
      return;
    }
    if (this.slashSelectedIdx >= items.length) this.slashSelectedIdx = 0;
    this.slashMenu.innerHTML =
      `<div class="slash-menu-head">Insert Literary Block</div>` +
      items
        .map(
          (item, i) => `
          <button type="button" class="slash-item ${i === this.slashSelectedIdx ? 'selected' : ''}" data-slash-id="${item.id}">
            <span class="slash-icon">${item.icon}</span>
            <span class="slash-text">
              <strong>${item.title}</strong>
              <span>${item.desc}</span>
            </span>
          </button>`
        )
        .join('');

    this.slashMenu.querySelectorAll('.slash-item').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.executeSlashCommand(btn.dataset.slashId);
      });
    });
  }

  executeSlashCommand(id) {
    // Strip the typed "/query" token cleanly
    if (this.slashAnchorNode && this.slashAnchorNode.nodeType === Node.TEXT_NODE) {
      const full = this.slashAnchorNode.textContent;
      const endOffset = this.slashStartOffset + 1 + this.slashQuery.length;
      this.slashAnchorNode.textContent = full.slice(0, this.slashStartOffset) + full.slice(endOffset);
      this.setCaretOffset(this.slashAnchorNode, this.slashStartOffset);
      this.savedRange = window.getSelection().getRangeAt(0).cloneRange();
    }
    this.closeSlashMenu();

    switch (id) {
      case 'ai':
        if (this.onAskAi) this.onAskAi(false);
        break;
      case 'h1':
      case 'h2':
      case 'h3':
      case 'p':
        this.execCommand('blockStyle', id);
        break;
      case 'quote':
        this.execCommand('blockStyle', 'blockquote');
        break;
      case 'dropcap':
        this.execCommand('dropCap');
        break;
      case 'epigraph':
      case 'callout':
      case 'verse':
      case 'dialogue':
        this.execCommand('blockStyle', id);
        break;
      case 'scenebreak':
        this.execCommand('sceneBreak');
        break;
      case 'ul':
        this.execCommand('insertUnorderedList');
        break;
      case 'ol':
        this.execCommand('insertOrderedList');
        break;
      case 'checklist':
        this.execCommand('checklist');
        break;
      case 'table':
        this.execCommand('table');
        break;
      case 'code':
        this.execCommand('blockStyle', 'pre');
        break;
      case 'image':
        this.execCommand('image');
        break;
      case 'footnote':
        this.execCommand('footnote');
        break;
      default:
        break;
    }
  }

  closeSlashMenu() {
    this.slashOpen = false;
    this.slashMenu.classList.remove('open');
  }

  /* --- FLOATING SELECTION BUBBLE TOOLBAR --- */
  showBubbleToolbar(sel) {
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const centerX = Math.max(150, Math.min(window.innerWidth - 150, rect.left + rect.width / 2));
    const topY = Math.max(58, rect.top - 10);
    this.bubbleBar.style.left = `${centerX}px`;
    this.bubbleBar.style.top = `${topY}px`;
    this.bubbleBar.classList.add('visible');
  }

  hideBubbleToolbar() {
    this.bubbleBar.classList.remove('visible');
  }

  /* --- FOCUS SPOTLIGHT & TYPEWRITER CENTERING --- */
  getActiveTopBlock() {
    const sel = window.getSelection();
    if (!sel || !sel.anchorNode) return null;
    let node = sel.anchorNode.nodeType === Node.TEXT_NODE ? sel.anchorNode.parentElement : sel.anchorNode;
    while (node && node.parentElement !== this.surface) {
      node = node.parentElement;
    }
    return node && node.parentElement === this.surface ? node : null;
  }

  updateActiveBlock() {
    const active = this.getActiveTopBlock();
    this.surface.querySelectorAll('.active-block').forEach((el) => {
      if (el !== active) el.classList.remove('active-block');
    });
    if (active) active.classList.add('active-block');
  }

  centerCaretVertically() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    const vpRect = this.viewport.getBoundingClientRect();
    if (!rect.height) return;
    const offsetFromMid = rect.top - (vpRect.top + vpRect.height * 0.45);
    if (Math.abs(offsetFromMid) > 28) {
      this.viewport.scrollBy({ top: offsetFromMid, behavior: 'smooth' });
    }
  }

  updateRibbonActiveStates() {
    const cmds = ['bold', 'italic', 'underline', 'strikeThrough', 'justifyLeft', 'justifyCenter', 'justifyRight', 'insertUnorderedList', 'insertOrderedList'];
    cmds.forEach((cmd) => {
      let state = false;
      try {
        state = document.queryCommandState(cmd);
      } catch {
        state = false;
      }
      document.querySelectorAll(`[data-cmd="${cmd}"]`).forEach((btn) => {
        btn.classList.toggle('active', state);
      });
    });

    const hasHighlight = !!this.getActiveHighlightColor();
    document.querySelectorAll('[data-cmd="highlight"]').forEach((btn) => {
      btn.classList.toggle('active', hasHighlight);
    });
  }

  /* --- INK FLOW (NO-BACKSPACE FREEWRITE RITUAL) --- */
  startInkFlow(minutes = 5) {
    this.stopInkFlow(false);
    this.inkFlowActive = true;
    this.inkFlowRemaining = minutes * 60;
    this.inkFlowStartWords = countWords(stripHtml(this.surface.innerHTML));

    const banner = document.getElementById('inkflow-banner');
    const timerEl = document.getElementById('inkflow-timer');
    banner.classList.add('active');

    const tick = () => {
      const m = String(Math.floor(this.inkFlowRemaining / 60)).padStart(2, '0');
      const s = String(this.inkFlowRemaining % 60).padStart(2, '0');
      timerEl.textContent = `${m}:${s}`;
      if (this.inkFlowRemaining <= 0) {
        this.stopInkFlow(true);
        return;
      }
      this.inkFlowRemaining -= 1;
    };
    tick();
    this.inkFlowTimer = setInterval(tick, 1000);
    this.surface.focus();
    this.onNotify(`Ink Flow begun (${minutes} min) — Backspace rests gently while you write`);
  }

  stopInkFlow(completed = false) {
    clearInterval(this.inkFlowTimer);
    this.inkFlowTimer = null;
    const wasActive = this.inkFlowActive;
    this.inkFlowActive = false;
    const banner = document.getElementById('inkflow-banner');
    if (banner) banner.classList.remove('active');
    if (wasActive) {
      const gained = Math.max(0, countWords(stripHtml(this.surface.innerHTML)) - this.inkFlowStartWords);
      this.onNotify(
        completed
          ? `Ink Flow complete — ${gained} uninhibited words poured onto the page`
          : `Ink Flow paused (+${gained} words)`
      );
    }
  }

  /* --- FIND & REPLACE --- */
  initFindReplace() {
    const findInput = document.getElementById('find-input');
    const replaceInput = document.getElementById('replace-input');
    const countEl = document.getElementById('find-count');

    const updateCount = () => {
      const q = findInput.value;
      if (!q) {
        countEl.textContent = '';
        return;
      }
      const text = this.surface.textContent || '';
      const matches = text.toLowerCase().split(q.toLowerCase()).length - 1;
      countEl.textContent = `${matches} found`;
    };

    findInput.addEventListener('input', updateCount);

    document.getElementById('find-next-btn').addEventListener('click', () => {
      const q = findInput.value;
      if (!q) return;
      if (window.find) {
        window.find(q, false, false, true);
      }
      updateCount();
    });

    document.getElementById('replace-all-btn').addEventListener('click', () => {
      const q = findInput.value;
      const rep = replaceInput.value;
      if (!q) return;
      const walker = document.createTreeWalker(this.surface, NodeFilter.SHOW_TEXT);
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      let replacedCount = 0;
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((n) => {
        if (regex.test(n.textContent)) {
          n.textContent = n.textContent.replace(regex, () => {
            replacedCount += 1;
            return rep;
          });
        }
      });
      this.syncChapterContent();
      updateCount();
      this.onNotify(`Replaced ${replacedCount} occurrence${replacedCount === 1 ? '' : 's'}`);
    });

    document.getElementById('find-close-btn').addEventListener('click', () => {
      this.findBar.classList.remove('open');
    });
  }

  toggleFindBar() {
    this.findBar.classList.toggle('open');
    if (this.findBar.classList.contains('open')) {
      document.getElementById('find-input').focus();
    }
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
