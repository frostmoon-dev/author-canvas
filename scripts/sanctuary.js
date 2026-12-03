/* ==========================================================================
   COLORATURA — Creative Block Sanctuary ("Unblocking Atelier")
   Honors creative stillness instead of pressuring the writer:
   - Oblique Literary Prompts & Coloratura Sensory Sparks
   - 4-4-6 Luminous Tide Breathing Pause
   - Scratchpad & Darlings Vault (safe harbor for cut lines)
   - Live Color Harmony, WCAG Contrast & Readability Telemetry
   ========================================================================== */

import { store, uid, countWords, stripHtml } from './state.js';
import { soundscape } from './audio.js';
import { getEditionByTheme } from './editions.js';

const PROMPTS = {
  coloratura: [
    'Describe a quiet sound that only becomes audible after everyone else in the house has fallen asleep.',
    'Begin a paragraph with the exact color of light resting on glass five minutes before dawn.',
    'Write a small scene where nothing happens externally, yet two people quietly realize an era has ended.',
    'What object in your character’s pocket holds the scent of a place they can never return to?',
    'Let the weather answer a question your protagonist is too hesitant to speak aloud.'
  ],
  sensory: [
    'Anchor the next paragraph in temperature and texture—forbid yourself from naming any emotion directly.',
    'Describe the taste of tea, salt air, or rain on stone before introducing the person who notices it.',
    'Follow a single shadow as it moves across the table while two characters avoid the real subject.',
    'What small imperfection in the room keeps pulling your narrator’s eye away from the conversation?'
  ],
  dialogue: [
    'Write six lines of dialogue where neither speaker answers the question that was actually asked.',
    'Start mid-sentence with a gentle confession that was meant to sound casual.',
    'Have a character repeat an old proverb—and immediately realize they no longer believe it.',
    'Let one character speak only in questions while the other is busy folding, pouring, or mending something.'
  ],
  shift: [
    'Skip ahead twenty minutes in the scene. What is left sitting untouched on the table?',
    'Rewrite the blocked moment from the point of view of an object or an overheard passerby.',
    'Lower the stakes by half: instead of the grand confrontation, write the small errand right before it.',
    'Insert a forgotten letter, a missed ferry, or a sudden pause in the rain to break the room’s symmetry.'
  ],
  character: [
    'What habit does your character perform when they are trying to look composed?',
    'Describe a kindness your protagonist accepted years ago and never figured out how to repay.',
    'Write three private sentences your character would erase immediately if anyone leaned over their shoulder.',
    'What small lie does your character tell themselves to make mornings gentler?'
  ]
};

const THEME_SPECS = {
  'raw-cream': {
    name: 'Raw Cream',
    ratio: '10.37 : 1',
    grade: 'WCAG AAA',
    note: 'Unbleached raw cream paper (#EAE4DA / #D9D1C4) with Deep Umber ink (#3A2C29 / #53403C) and Slate Mist punctuation (#465368).'
  },
  'warm-oat': {
    name: 'Warm Oat',
    ratio: '7.05 : 1',
    grade: 'WCAG AAA',
    note: 'Kraft oat linen (#C6BBA9 / #B3A696) paired with Deep Umber ink (#3A2C29). Soft low-glare tone for long afternoon sessions.'
  },
  'slate-mist': {
    name: 'Slate Mist',
    ratio: '6.10 : 1',
    grade: 'WCAG AA+',
    note: 'Coastal chambray slate (#454D5E / #858DA0) with warm Raw Cream ink (#EAE4DA) for quiet dusk drafting.'
  },
  'deep-umber': {
    name: 'Deep Umber',
    ratio: '10.16 : 1',
    grade: 'WCAG AAA',
    note: 'Espresso linen night folio (#3E302D / #53403C) paired with Warm Cream ink (#ECE6DC / #D9D1C4) and pale Slate accents.'
  }
};

export class SanctuaryController {
  constructor({ onNotify, onInsertPrompt, onStartInkFlow }) {
    this.onNotify = onNotify;
    this.onInsertPrompt = onInsertPrompt;
    this.onStartInkFlow = onStartInkFlow;

    this.activeCategory = 'coloratura';
    this.currentPrompt = PROMPTS.coloratura[0];
    this.breathRunning = false;
    this.breathTimers = [];

    this.initTabs();
    this.initMusePane();
    this.initSoundPane();
    this.initVaultPane();
    this.initHarmonyPane();
    this.renderVault();
    this.updateTelemetry();
  }

  initTabs() {
    document.querySelectorAll('.sanctuary-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.sanctuaryTab;
        store.state.activeSanctuaryTab = target;
        document.querySelectorAll('.sanctuary-tab').forEach((t) => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.sanctuary-pane').forEach((p) => {
          p.classList.toggle('active', p.id === `sanctuary-pane-${target}`);
        });
        store.emit('ui-update');
      });
    });
  }

  initMusePane() {
    const promptEl = document.getElementById('muse-prompt-text');
    promptEl.textContent = this.currentPrompt;

    // Prompt category chips
    document.querySelectorAll('[data-prompt-cat]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeCategory = chip.dataset.promptCat;
        document.querySelectorAll('[data-prompt-cat]').forEach((c) => c.classList.toggle('active', c === chip));
        this.nextPrompt();
      });
    });

    document.getElementById('muse-next-prompt').addEventListener('click', () => this.nextPrompt());

    document.getElementById('muse-whisper-prompt').addEventListener('click', () => {
      const bar = document.getElementById('ghost-prompt-bar');
      document.getElementById('ghost-prompt-text').textContent = this.currentPrompt;
      bar.classList.add('visible');
      this.onNotify('Prompt whispered softly above your sheet');
    });

    document.getElementById('muse-insert-prompt').addEventListener('click', () => {
      this.onInsertPrompt(this.currentPrompt);
    });

    document.getElementById('ghost-prompt-dismiss').addEventListener('click', () => {
      document.getElementById('ghost-prompt-bar').classList.remove('visible');
    });

    // Ink Flow ritual buttons
    document.querySelectorAll('[data-inkflow-mins]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onStartInkFlow(Number(btn.dataset.inkflowMins));
      });
    });

    // 4-4-6 Luminous Tide Breathing Ritual
    const breathBtn = document.getElementById('breath-toggle-btn');
    breathBtn.addEventListener('click', () => {
      if (this.breathRunning) {
        this.stopBreathing();
      } else {
        this.startBreathing();
      }
    });
  }

  nextPrompt() {
    const pool = PROMPTS[this.activeCategory] || PROMPTS.coloratura;
    const candidates = pool.filter((p) => p !== this.currentPrompt);
    this.currentPrompt = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    const idx = pool.indexOf(this.currentPrompt) + 1;
    const card = document.getElementById('index-prompt-card');
    const numEl = document.getElementById('prompt-card-serial');
    const catEl = document.getElementById('prompt-card-cat');
    if (card) {
      card.classList.add('shuffling');
      setTimeout(() => {
        document.getElementById('muse-prompt-text').textContent = this.currentPrompt;
        if (numEl) numEl.textContent = `№ ${String(idx).padStart(2, '0')} / ${String(pool.length).padStart(2, '0')}`;
        if (catEl) catEl.textContent = this.activeCategory;
        card.classList.remove('shuffling');
      }, 140);
    } else {
      document.getElementById('muse-prompt-text').textContent = this.currentPrompt;
    }
  }

  startBreathing() {
    this.stopBreathing();
    this.breathRunning = true;
    const stage = document.getElementById('breath-stage');
    const cue = document.getElementById('breath-cue');
    const btn = document.getElementById('breath-toggle-btn');
    btn.textContent = 'End Breathing Pause';

    const cycle = () => {
      if (!this.breathRunning) return;
      stage.className = 'breath-stage inhale';
      cue.textContent = 'Breathe in gently… (4s)';

      const t1 = setTimeout(() => {
        if (!this.breathRunning) return;
        stage.className = 'breath-stage hold';
        cue.textContent = 'Rest in stillness… (4s)';
      }, 4000);

      const t2 = setTimeout(() => {
        if (!this.breathRunning) return;
        stage.className = 'breath-stage exhale';
        cue.textContent = 'Release the page… (6s)';
      }, 8000);

      const t3 = setTimeout(() => {
        if (this.breathRunning) cycle();
      }, 14000);

      this.breathTimers.push(t1, t2, t3);
    };

    cycle();
  }

  stopBreathing() {
    this.breathRunning = false;
    this.breathTimers.forEach(clearTimeout);
    this.breathTimers = [];
    const stage = document.getElementById('breath-stage');
    const cue = document.getElementById('breath-cue');
    const btn = document.getElementById('breath-toggle-btn');
    if (stage) stage.className = 'breath-stage';
    if (cue) cue.textContent = 'A sixty-second pause when words feel heavy.';
    if (btn) btn.textContent = 'Begin 4-4-6 Breathing Tide';
  }

  initSoundPane() {
    document.querySelectorAll('[data-sound-channel]').forEach((slider) => {
      slider.addEventListener('input', () => {
        const ch = slider.dataset.soundChannel;
        const val = Number(slider.value) / 100;
        soundscape.setLevel(ch, val);
        const pct = document.getElementById(`sound-val-${ch}`);
        if (pct) pct.textContent = `${Math.round(val * 100)}%`;
        this.updateAudioButtonIndicator();
      });
    });

    document.getElementById('sound-preset-coloratura').addEventListener('click', () => {
      this.applySoundPreset({ celesta: 52, tide: 38, rain: 15, warmth: 20 });
      this.onNotify('Coloratura Nocturne soundscape blooming softly');
    });

    document.getElementById('sound-preset-rain').addEventListener('click', () => {
      this.applySoundPreset({ celesta: 18, tide: 12, rain: 62, warmth: 35 });
      this.onNotify('Rain on Conservatory Glass soundscape active');
    });

    document.getElementById('sound-mute-all').addEventListener('click', () => {
      this.applySoundPreset({ celesta: 0, tide: 0, rain: 0, warmth: 0 });
      soundscape.muteAll();
      this.onNotify('Silence restored');
    });
  }

  applySoundPreset(preset) {
    Object.entries(preset).forEach(([ch, pct]) => {
      const slider = document.querySelector(`[data-sound-channel="${ch}"]`);
      if (slider) slider.value = String(pct);
      const label = document.getElementById(`sound-val-${ch}`);
      if (label) label.textContent = `${pct}%`;
      soundscape.setLevel(ch, pct / 100);
    });
    this.updateAudioButtonIndicator();
  }

  updateAudioButtonIndicator() {
    const headerBtn = document.getElementById('btn-toggle-sanctuary');
    if (headerBtn) {
      headerBtn.classList.toggle('sound-live', soundscape.isAnyActive());
    }
  }

  initVaultPane() {
    const scratchpad = document.getElementById('scratchpad-textarea');
    scratchpad.addEventListener('input', () => {
      store.getActiveManuscript().scratchpad = scratchpad.value;
      store.emit('vault-update');
    });
  }

  addDarling(text) {
    const ms = store.getActiveManuscript();
    ms.darlings.unshift({
      id: uid('darl'),
      text,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    store.emit('vault-update');
    this.renderVault();
    this.onNotify('Line sheltered safely in your Darlings Vault');
  }

  renderVault() {
    const ms = store.getActiveManuscript();
    const scratchpad = document.getElementById('scratchpad-textarea');
    if (scratchpad) scratchpad.value = ms.scratchpad || '';

    const list = document.getElementById('darlings-list');
    if (!list) return;
    if (!ms.darlings || !ms.darlings.length) {
      list.innerHTML = `<p class="atelier-card-sub">Highlight any line on your page and click <strong>Vault</strong> in the floating toolbar to keep precious cut sentences safe here.</p>`;
      return;
    }

    list.innerHTML = ms.darlings
      .map(
        (d) => `
        <div class="darling-item">
          <div>“${d.text.replace(/</g, '&lt;')}”</div>
          <div class="darling-meta">
            <span>${d.savedAt}</span>
            <span>
              <button type="button" class="card-link-action" data-insert-darling="${d.id}">Restore</button>
              <button type="button" class="card-link-action" data-remove-darling="${d.id}">Release</button>
            </span>
          </div>
        </div>`
      )
      .join('');

    list.querySelectorAll('[data-insert-darling]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = ms.darlings.find((x) => x.id === btn.dataset.insertDarling);
        if (d) this.onInsertPrompt(d.text);
      });
    });

    list.querySelectorAll('[data-remove-darling]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ms.darlings = ms.darlings.filter((x) => x.id !== btn.dataset.removeDarling);
        store.emit('vault-update');
        this.renderVault();
      });
    });
  }

  initHarmonyPane() {
    const goalInput = document.getElementById('session-goal-input');
    goalInput.value = store.state.sessionGoal || 750;
    goalInput.addEventListener('change', () => {
      store.state.sessionGoal = Math.max(50, Number(goalInput.value) || 500);
      store.emit('ui-update');
      this.updateTelemetry();
    });
  }

  updateTelemetry() {
    const ms = store.getActiveManuscript();
    const ch = store.getActiveChapter();
    const chText = stripHtml(ch.content);
    const chWords = countWords(chText);
    const chChars = chText.replace(/\s+/g, ' ').trim().length;
    const totalWords = ms.chapters.reduce((sum, c) => sum + countWords(stripHtml(c.content)), 0);
    const readMins = Math.max(1, Math.ceil(chWords / 225));
    const goal = store.state.sessionGoal || 750;
    const pct = Math.min(100, Math.round((chWords / goal) * 100));

    // Footer live metrics
    const fWords = document.getElementById('footer-word-count');
    const fTotal = document.getElementById('footer-total-words');
    const fRead = document.getElementById('footer-read-time');
    const fGoalFill = document.getElementById('footer-goal-fill');
    const fGoalText = document.getElementById('footer-goal-text');

    if (fWords) fWords.textContent = `${chWords.toLocaleString()} words`;
    if (fTotal) fTotal.textContent = `${totalWords.toLocaleString()} manuscript`;
    if (fRead) fRead.textContent = `~${readMins} min read`;
    if (fGoalFill) fGoalFill.style.width = `${pct}%`;
    if (fGoalText) fGoalText.textContent = `${pct}% of ${goal}`;

    // Harmony & Readability pane metrics (dynamically synced with all 8 Editions)
    const spec = getEditionByTheme(store.state.theme);
    const setEl = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setEl('harmony-contrast-ratio', spec.contrast);
    setEl('harmony-contrast-grade', `${spec.name} · ${spec.grade}`);
    setEl('harmony-theme-note', spec.note);
    setEl('telemetry-measure', `${store.state.typography.measure}ch`);
    setEl('telemetry-leading', `${store.state.typography.lineHeight}`);
    setEl('telemetry-chars', chChars.toLocaleString());
    setEl('telemetry-manuscript-words', totalWords.toLocaleString());

    const swatchWrap = document.getElementById('harmony-swatches-grid');
    if (swatchWrap && spec.swatches) {
      swatchWrap.innerHTML = spec.swatches
        .map(
          (sw) => `
          <div class="harmony-swatch">
            <div class="harmony-swatch-fill" style="background:${sw.hex};"></div>
            <div class="harmony-swatch-meta"><strong>${sw.name}</strong><span>${sw.hex}</span></div>
          </div>`
        )
        .join('');
    }
  }
}
