/* ==========================================================================
   COLORATURA — Spatial Story Canvas Controller
   Freeform tactile pinboard for mapping scenes, characters, settings,
   sensory motifs, and narrative threads — seamlessly bridged to the manuscript.
   ========================================================================== */

import { store, uid } from './state.js';

const KIND_LABELS = {
  scene: 'Scene Beat',
  character: 'Character',
  setting: 'Setting',
  sensory: 'Sensory Motif',
  thread: 'Plot Thread'
};

export class StoryCanvasController {
  constructor({ onNotify, onSendToManuscript }) {
    this.onNotify = onNotify;
    this.onSendToManuscript = onSendToManuscript;

    this.viewport = document.getElementById('canvas-viewport');
    this.world = document.getElementById('canvas-world');
    this.svg = document.getElementById('canvas-threads-svg');
    this.cardsLayer = document.getElementById('canvas-cards-layer');
    this.zoomLabel = document.getElementById('canvas-zoom-label');

    this.connectingFromId = null;
    this.isPanning = false;
    this.panStart = { x: 0, y: 0 };

    this.initControls();
    this.render();
  }

  initControls() {
    // Add card buttons by kind
    document.querySelectorAll('[data-add-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.addCard(btn.dataset.addCard);
      });
    });

    // Zoom controls
    document.getElementById('canvas-zoom-in').addEventListener('click', () => this.adjustZoom(0.12));
    document.getElementById('canvas-zoom-out').addEventListener('click', () => this.adjustZoom(-0.12));
    document.getElementById('canvas-zoom-reset').addEventListener('click', () => {
      const c = store.getActiveManuscript().canvas;
      c.zoom = 1;
      c.panX = 60;
      c.panY = 40;
      this.applyTransform();
      store.emit('canvas-update');
    });

    // Panning on blank canvas background (Mouse + Touch + Stylus via Pointer Events)
    this.viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.story-card') || e.target.closest('.canvas-zoom-pill')) return;
      this.isPanning = true;
      this.viewport.classList.add('panning');
      const c = store.getActiveManuscript().canvas;
      this.panStart = { x: e.clientX - c.panX, y: e.clientY - c.panY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isPanning) return;
      const c = store.getActiveManuscript().canvas;
      c.panX = e.clientX - this.panStart.x;
      c.panY = e.clientY - this.panStart.y;
      this.applyTransform();
    });

    const endPan = () => {
      if (this.isPanning) {
        this.isPanning = false;
        this.viewport.classList.remove('panning');
        store.emit('canvas-update');
      }
    };
    window.addEventListener('pointerup', endPan);
    window.addEventListener('pointercancel', endPan);

    // Wheel zoom with Ctrl/Meta or smooth pan
    this.viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const c = store.getActiveManuscript().canvas;
        if (e.ctrlKey || e.metaKey) {
          this.adjustZoom(e.deltaY < 0 ? 0.08 : -0.08);
        } else {
          c.panX -= e.deltaX * 0.8;
          c.panY -= e.deltaY * 0.8;
          this.applyTransform();
        }
      },
      { passive: false }
    );
  }

  adjustZoom(delta) {
    const c = store.getActiveManuscript().canvas;
    c.zoom = Math.max(0.55, Math.min(1.65, Number((c.zoom + delta).toFixed(2))));
    this.applyTransform();
    store.emit('canvas-update');
  }

  applyTransform() {
    const c = store.getActiveManuscript().canvas;
    this.world.style.transform = `translate(${c.panX}px, ${c.panY}px) scale(${c.zoom})`;
    this.zoomLabel.textContent = `${Math.round(c.zoom * 100)}%`;
  }

  addCard(kind = 'scene') {
    const c = store.getActiveManuscript().canvas;
    const offset = (c.cards.length % 6) * 28;
    const card = {
      id: uid('card'),
      kind,
      title: `New ${KIND_LABELS[kind] || 'Note'}`,
      body: '',
      x: Math.round((-c.panX + 160 + offset) / c.zoom),
      y: Math.round((-c.panY + 110 + offset) / c.zoom)
    };
    c.cards.push(card);
    this.render();
    store.emit('canvas-update');
    this.onNotify(`Pinned a new ${KIND_LABELS[kind]} card`);
  }

  render() {
    const c = store.getActiveManuscript().canvas;
    this.applyTransform();
    this.cardsLayer.innerHTML = '';

    c.cards.forEach((card) => {
      const el = document.createElement('article');
      el.className = 'story-card';
      if (this.connectingFromId === card.id) el.classList.add('selected-link');
      el.dataset.id = card.id;
      el.dataset.kind = card.kind;
      el.style.left = `${card.x}px`;
      el.style.top = `${card.y}px`;

      el.innerHTML = `
        <div class="story-card-head">
          <span class="story-card-badge">${KIND_LABELS[card.kind] || 'Note'}</span>
          <div class="story-card-tools">
            <button type="button" class="chapter-mini-btn" data-action="link" title="Weave thread to another card">☍</button>
            <button type="button" class="chapter-mini-btn" data-action="delete" title="Remove card">×</button>
          </div>
        </div>
        <div class="story-card-body">
          <input type="text" class="story-card-title" value="${this.escapeAttr(card.title)}" placeholder="Card title…">
          <textarea class="story-card-text" placeholder="Jot down imagery, dialogue, or plot resonance…">${this.escapeHtml(card.body)}</textarea>
        </div>
        <div class="story-card-foot">
          <span>Drag header to arrange</span>
          <button type="button" class="card-link-action" data-action="promote">Draft as Chapter →</button>
        </div>
      `;

      // Bind inputs
      const titleInput = el.querySelector('.story-card-title');
      const bodyInput = el.querySelector('.story-card-text');
      titleInput.addEventListener('input', () => {
        card.title = titleInput.value;
        store.emit('canvas-update');
      });
      bodyInput.addEventListener('input', () => {
        card.body = bodyInput.value;
        store.emit('canvas-update');
      });

      // Thread linking
      el.querySelector('[data-action="link"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleLinkClick(card.id);
      });

      el.addEventListener('click', () => {
        if (this.connectingFromId && this.connectingFromId !== card.id) {
          this.completeLink(this.connectingFromId, card.id);
        }
      });

      // Delete card
      el.querySelector('[data-action="delete"]').addEventListener('click', (e) => {
        e.stopPropagation();
        c.cards = c.cards.filter((x) => x.id !== card.id);
        c.threads = c.threads.filter((t) => t.from !== card.id && t.to !== card.id);
        if (this.connectingFromId === card.id) this.connectingFromId = null;
        this.render();
        store.emit('canvas-update');
      });

      // Promote card into a manuscript chapter
      el.querySelector('[data-action="promote"]').addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSendToManuscript(card);
      });

      // Drag card by header (Mouse + Touch + Stylus)
      const head = el.querySelector('.story-card-head');
      head.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        e.stopPropagation();
        el.classList.add('dragging');
        const startMouseX = e.clientX;
        const startMouseY = e.clientY;
        const origX = card.x;
        const origY = card.y;
        const zoom = c.zoom;

        const onMove = (ev) => {
          card.x = Math.max(20, Math.round(origX + (ev.clientX - startMouseX) / zoom));
          card.y = Math.max(20, Math.round(origY + (ev.clientY - startMouseY) / zoom));
          el.style.left = `${card.x}px`;
          el.style.top = `${card.y}px`;
          this.renderThreads();
        };

        const onUp = () => {
          el.classList.remove('dragging');
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          store.emit('canvas-update');
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      this.cardsLayer.appendChild(el);
    });

    this.renderThreads();
  }

  handleLinkClick(cardId) {
    if (!this.connectingFromId) {
      this.connectingFromId = cardId;
      this.viewport.classList.add('connecting');
      this.onNotify('Select a second card to weave a narrative thread');
      this.render();
    } else if (this.connectingFromId === cardId) {
      this.connectingFromId = null;
      this.viewport.classList.remove('connecting');
      this.render();
    } else {
      this.completeLink(this.connectingFromId, cardId);
    }
  }

  completeLink(fromId, toId) {
    const c = store.getActiveManuscript().canvas;
    const exists = c.threads.some(
      (t) => (t.from === fromId && t.to === toId) || (t.from === toId && t.to === fromId)
    );
    if (!exists) {
      c.threads.push({ id: uid('th'), from: fromId, to: toId });
      this.onNotify('Narrative thread woven (click any thread to untie)');
    }
    this.connectingFromId = null;
    this.viewport.classList.remove('connecting');
    this.render();
    store.emit('canvas-update');
  }

  renderThreads() {
    const c = store.getActiveManuscript().canvas;
    const cardEls = new Map();
    this.cardsLayer.querySelectorAll('.story-card').forEach((el) => {
      cardEls.set(el.dataset.id, el);
    });

    this.svg.innerHTML = '';
    c.threads.forEach((th) => {
      const a = c.cards.find((x) => x.id === th.from);
      const b = c.cards.find((x) => x.id === th.to);
      if (!a || !b) return;

      const elA = cardEls.get(a.id);
      const elB = cardEls.get(b.id);
      const wA = elA ? elA.offsetWidth : 270;
      const hA = elA ? elA.offsetHeight : 180;
      const wB = elB ? elB.offsetWidth : 270;
      const hB = elB ? elB.offsetHeight : 180;

      const x1 = a.x + wA / 2;
      const y1 = a.y + hA / 2;
      const x2 = b.x + wB / 2;
      const y2 = b.y + hB / 2;
      const dx = (x2 - x1) * 0.45;
      const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      hit.setAttribute('d', d);
      hit.setAttribute('class', 'canvas-thread-hit');
      hit.addEventListener('click', (e) => {
        e.stopPropagation();
        c.threads = c.threads.filter((t) => t.id !== th.id);
        this.renderThreads();
        store.emit('canvas-update');
        this.onNotify('Thread untied');
      });

      const visible = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      visible.setAttribute('d', d);
      visible.setAttribute('class', 'canvas-thread-path');

      this.svg.appendChild(hit);
      this.svg.appendChild(visible);
    });
  }

  escapeHtml(str) {
    return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  escapeAttr(str) {
    return this.escapeHtml(str).replace(/"/g, '&quot;');
  }
}
