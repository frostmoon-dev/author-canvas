/* ==========================================================================
   COLORATURA — Gemini API Literary Co-Writer
   Snippet-aware AI writing studio powered directly by Google's Gemini REST API.
   BYOK (API key stored strictly in user's localStorage, never transmitted
   anywhere except generativelanguage.googleapis.com).
   ========================================================================== */

import { store, stripHtml } from './state.js';

const KEY_STORAGE = 'coloratura_gemini_api_key';
const MODEL_STORAGE = 'coloratura_gemini_model';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const DEFAULT_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Fast)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Literary)' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' }
];

const MODE_INSTRUCTIONS = {
  continue:
    'Continue the story seamlessly from where the writer left off. Match their exact point of view, verb tense, diction, emotional restraint, and sentence cadence. Output only the continuation prose.',
  unblock:
    'The writer is paused in a creative block. Based on their snippet and manuscript context, offer 3 distinct, concrete, character-grounded next beats or sensory openings they could explore next. Keep each option concise (2–3 sentences).',
  deepen:
    'Rewrite and enrich the provided snippet with sharper sensory texture (sound, light, temperature, tactile detail) and subtle emotional subtext while preserving the author’s voice and plot facts. Output only the revised prose.',
  dialogue:
    'Write or extend natural, subtext-rich dialogue grounded in the provided snippet and characters. Balance spoken lines with quiet physical action beats. Output only the scene prose.',
  polish:
    'Lightly edit the provided snippet for rhythm, clarity, and evocative phrasing without flattening the author’s distinctive voice or adding cliché flourishes. Output only the polished prose.',
  custom:
    'Follow the writer’s specific direction carefully while staying completely faithful to their existing prose style, POV, tense, and story details. Output only clean literary prose unless they explicitly ask for brainstorming.'
};

const LENGTH_GUIDANCE = {
  short: 'Keep the response concise: roughly 1 paragraph (70–130 words).',
  medium: 'Write roughly 2 to 3 well-paced paragraphs (180–320 words).',
  long: 'Write a fuller scene passage of roughly 4 to 6 paragraphs (380–650 words).'
};

export class GeminiCoWriter {
  constructor({ onNotify, onInsertHtml, onReplaceSelection, onSaveDarling }) {
    this.onNotify = onNotify;
    this.onInsertHtml = onInsertHtml;
    this.onReplaceSelection = onReplaceSelection;
    this.onSaveDarling = onSaveDarling;

    this.apiKey = localStorage.getItem(KEY_STORAGE) || '';
    this.model = localStorage.getItem(MODEL_STORAGE) || DEFAULT_MODELS[0].id;
    this.availableModels = [...DEFAULT_MODELS];

    this.activeMode = 'continue';
    this.activeLength = 'medium';
    this.capturedSnippet = '';
    this.hasSelectionOrigin = false;
    this.lastOutput = '';
    this.isGenerating = false;
    this.abortCtrl = null;

    this.initUI();
  }

  initUI() {
    this.keyInput = document.getElementById('gemini-api-key');
    this.keyStatus = document.getElementById('gemini-key-status');
    this.modelSelect = document.getElementById('gemini-model-select');
    this.snippetInput = document.getElementById('gemini-snippet-input');
    this.snippetMeta = document.getElementById('gemini-snippet-meta');
    this.instructionInput = document.getElementById('gemini-instruction-input');
    this.includeBibleCheck = document.getElementById('gemini-include-bible');
    this.includePrecedingCheck = document.getElementById('gemini-include-preceding');
    this.generateBtn = document.getElementById('gemini-generate-btn');
    this.outputWrap = document.getElementById('gemini-output-wrap');
    this.outputBody = document.getElementById('gemini-output-body');
    this.outputStatus = document.getElementById('gemini-output-status');
    this.replaceBtn = document.getElementById('gemini-replace-btn');

    if (!this.keyInput) return;

    this.keyInput.value = this.apiKey;
    this.renderModelOptions();
    this.updateKeyStatus();

    // Save API key & auto-discover available models
    document.getElementById('gemini-save-key-btn').addEventListener('click', async () => {
      const key = this.keyInput.value.trim();
      this.apiKey = key;
      if (key) {
        localStorage.setItem(KEY_STORAGE, key);
        this.updateKeyStatus();
        this.onNotify('Gemini API key saved locally in this browser');
        await this.refreshAvailableModels(true);
      } else {
        localStorage.removeItem(KEY_STORAGE);
        this.updateKeyStatus();
        this.onNotify('Gemini API key cleared');
      }
    });

    document.getElementById('gemini-toggle-key-vis').addEventListener('click', (e) => {
      const isPwd = this.keyInput.type === 'password';
      this.keyInput.type = isPwd ? 'text' : 'password';
      e.currentTarget.textContent = isPwd ? 'Hide' : 'Show';
    });

    document.getElementById('gemini-refresh-models-btn').addEventListener('click', () => {
      this.refreshAvailableModels(false);
    });

    this.modelSelect.addEventListener('change', () => {
      this.model = this.modelSelect.value;
      localStorage.setItem(MODEL_STORAGE, this.model);
    });

    // Snippet capture helpers
    document.getElementById('gemini-grab-selection-btn').addEventListener('click', () => {
      this.captureFromEditor(false);
    });

    document.getElementById('gemini-grab-recent-btn').addEventListener('click', () => {
      this.captureRecentParagraphs();
    });

    document.getElementById('gemini-clear-snippet-btn').addEventListener('click', () => {
      this.capturedSnippet = '';
      this.hasSelectionOrigin = false;
      this.snippetInput.value = '';
      this.updateSnippetMeta();
    });

    this.snippetInput.addEventListener('input', () => {
      this.capturedSnippet = this.snippetInput.value;
      this.updateSnippetMeta();
    });

    // Quick Mode chips
    document.querySelectorAll('[data-gemini-mode]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeMode = chip.dataset.geminiMode;
        document.querySelectorAll('[data-gemini-mode]').forEach((c) => c.classList.toggle('active', c === chip));
        this.updatePlaceholderForMode();
      });
    });

    // Length chips
    document.querySelectorAll('[data-gemini-len]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeLength = chip.dataset.geminiLen;
        document.querySelectorAll('[data-gemini-len]').forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    // Generate / Stop button
    this.generateBtn.addEventListener('click', () => {
      if (this.isGenerating && this.abortCtrl) {
        this.abortCtrl.abort();
        return;
      }
      this.generate();
    });

    // Cmd/Ctrl+Enter inside instruction box triggers generation
    this.instructionInput.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        this.generate();
      }
    });

    // Draft Proof Slip Actions
    document.getElementById('gemini-insert-btn').addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onInsertHtml(this.proseToHtml(this.lastOutput));
      this.onNotify('Draft placed onto your page (Ctrl+Z to undo)');
    });

    this.replaceBtn.addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onReplaceSelection(this.proseToHtml(this.lastOutput));
      this.onNotify('Replaced snippet with Gemini draft (Ctrl+Z to undo)');
    });

    document.getElementById('gemini-vault-btn').addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onSaveDarling(this.lastOutput.trim());
    });

    document.getElementById('gemini-copy-btn').addEventListener('click', async () => {
      if (!this.lastOutput) return;
      try {
        await navigator.clipboard.writeText(this.lastOutput);
        this.onNotify('Copied draft to clipboard');
      } catch {
        this.onNotify('Select the text in the proof slip to copy');
      }
    });

    document.getElementById('gemini-retry-btn').addEventListener('click', () => {
      this.generate();
    });

    document.getElementById('gemini-discard-btn').addEventListener('click', () => {
      this.lastOutput = '';
      this.outputWrap.classList.remove('visible');
    });

    this.updatePlaceholderForMode();
    this.updateSnippetMeta();
  }

  updateKeyStatus() {
    if (!this.keyStatus) return;
    if (this.apiKey) {
      const tail = this.apiKey.slice(-4);
      this.keyStatus.textContent = `Key ready (…${tail})`;
    } else {
      this.keyStatus.textContent = 'No key set';
    }
  }

  renderModelOptions() {
    if (!this.modelSelect) return;
    const seen = new Set();
    const list = [];
    for (const m of this.availableModels) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        list.push(m);
      }
    }
    if (!seen.has(this.model)) {
      list.unshift({ id: this.model, label: this.model });
    }
    this.modelSelect.innerHTML = list
      .map((m) => `<option value="${m.id}" ${m.id === this.model ? 'selected' : ''}>${m.label}</option>`)
      .join('');
  }

  async refreshAvailableModels(silent = false) {
    if (!this.apiKey) {
      if (!silent) this.onNotify('Enter and save a Gemini API key first');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/models`, {
        headers: { 'x-goog-api-key': this.apiKey }
      });
      if (!res.ok) {
        if (!silent) this.onNotify(`Could not list models (HTTP ${res.status}) — check your API key`);
        return;
      }
      const data = await res.json();
      const models = (data.models || [])
        .filter(
          (m) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent') &&
            /gemini/i.test(m.name) &&
            !/embedding|imagen|veo|tts|audio|live|aqa/i.test(m.name)
        )
        .map((m) => {
          const id = m.name.replace(/^models\//, '');
          return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
        })
        .sort((a, b) => {
          // Prefer flash / pro latest models first
          const score = (id) =>
            (/flash/i.test(id) ? 10 : 0) +
            (/3\./.test(id) ? 20 : /2\.5/.test(id) ? 15 : /2\.0/.test(id) ? 8 : 0) -
            (/exp|preview|vision|001/i.test(id) ? 3 : 0);
          return score(b.id) - score(a.id);
        });

      if (models.length) {
        this.availableModels = models;
        if (!models.some((m) => m.id === this.model)) {
          this.model = models[0].id;
          localStorage.setItem(MODEL_STORAGE, this.model);
        }
        this.renderModelOptions();
        if (!silent) this.onNotify(`Loaded ${models.length} available Gemini models for your key`);
      }
    } catch {
      if (!silent) this.onNotify('Network error while checking Gemini models');
    }
  }

  captureFromEditor(autoFallbackRecent = true) {
    const sel = window.getSelection();
    const surface = document.getElementById('editor-surface');
    let text = '';
    if (sel && sel.rangeCount && surface && surface.contains(sel.anchorNode)) {
      text = sel.toString().trim();
    }
    if (text) {
      this.capturedSnippet = text;
      this.hasSelectionOrigin = true;
      this.snippetInput.value = text;
      this.updateSnippetMeta();
      this.onNotify('Captured highlighted snippet for Gemini');
      return true;
    }
    if (autoFallbackRecent) {
      this.captureRecentParagraphs();
      return true;
    }
    this.onNotify('Highlight text on your page first, or click “Use Recent”');
    return false;
  }

  captureRecentParagraphs() {
    const ch = store.getActiveChapter();
    const plain = stripHtml(ch.content).trim();
    if (!plain) {
      this.onNotify('Your chapter is still blank — type a few lines or write a prompt below');
      return;
    }
    const words = plain.split(/\s+/);
    const tail = words.slice(-220).join(' ');
    this.capturedSnippet = tail;
    this.hasSelectionOrigin = false;
    this.snippetInput.value = tail;
    this.updateSnippetMeta();
    this.onNotify('Loaded recent scene passage as snippet context');
  }

  updateSnippetMeta() {
    if (!this.snippetMeta) return;
    const text = (this.capturedSnippet || '').trim();
    if (!text) {
      this.snippetMeta.textContent = 'Empty — uses preceding chapter text';
      if (this.replaceBtn) this.replaceBtn.style.display = 'none';
      return;
    }
    const wc = text.split(/\s+/).filter(Boolean).length;
    this.snippetMeta.textContent = this.hasSelectionOrigin
      ? `Selected snippet · ${wc} words`
      : `Context snippet · ${wc} words`;
    if (this.replaceBtn) {
      this.replaceBtn.style.display = this.hasSelectionOrigin ? 'inline-flex' : 'none';
    }
  }

  updatePlaceholderForMode() {
    if (!this.instructionInput) return;
    const map = {
      continue: 'Optional direction (e.g. “Mirei hears footsteps on the gravel path outside…”)',
      unblock: 'Optional focus (e.g. “Give me 3 quiet ways to introduce the stranger at the ferry”)',
      deepen: 'Optional emphasis (e.g. “Focus on cold salt air, porcelain, and evening light”)',
      dialogue: 'Optional cue (e.g. “Let them talk around the letter without naming it directly”)',
      polish: 'Optional note (e.g. “Trim repetitive adjectives and vary sentence length”)',
      custom: 'Tell Gemini exactly what to write based on your snippet…'
    };
    this.instructionInput.placeholder = map[this.activeMode] || map.custom;
  }

  buildPrompt() {
    const ms = store.getActiveManuscript();
    const ch = store.getActiveChapter();
    const fullPlain = stripHtml(ch.content).trim();
    const snippet = (this.snippetInput.value || '').trim();
    const customDir = (this.instructionInput.value || '').trim();

    const systemInstruction = [
      'You are an attentive, restrained literary co-writer assisting an author inside a long-form book manuscript studio.',
      'Study the author’s provided snippet carefully and mirror their exact narrative voice, point of view, verb tense, rhythm, and restraint.',
      'Avoid melodrama, generic AI clichés (no "tapestry", "delve", "symphony of", "testament to"), and avoid conversational preamble or sign-off.',
      MODE_INSTRUCTIONS[this.activeMode] || MODE_INSTRUCTIONS.custom,
      this.activeMode === 'unblock' ? '' : LENGTH_GUIDANCE[this.activeLength] || LENGTH_GUIDANCE.medium
    ]
      .filter(Boolean)
      .join('\n');

    const parts = [];
    parts.push(`Manuscript: "${ms.title}" (${ms.genre})`);
    parts.push(`Chapter: "${ch.title}"${ch.subtitle ? ` — ${ch.subtitle}` : ''}`);

    if (this.includeBibleCheck?.checked && ms.canvas?.cards?.length) {
      const bibleLines = ms.canvas.cards
        .filter((c) => c.title || c.body)
        .slice(0, 12)
        .map((c) => `- [${c.kind.toUpperCase()}] ${c.title}: ${c.body}`)
        .join('\n');
      if (bibleLines) {
        parts.push(`\nStory Canvas Notes (Characters / Settings / Motifs):\n${bibleLines}`);
      }
    }

    if (this.includePrecedingCheck?.checked && fullPlain) {
      const words = fullPlain.split(/\s+/);
      const excerpt = words.slice(-750).join(' ');
      parts.push(`\nPreceding Manuscript Context:\n"""\n${excerpt}\n"""`);
    }

    if (snippet) {
      parts.push(`\nFocused Writer Snippet:\n"""\n${snippet}\n"""`);
    }

    if (customDir) {
      parts.push(`\nAuthor’s Direction:\n${customDir}`);
    } else if (!snippet && !fullPlain) {
      parts.push('\nAuthor’s Direction:\nBegin the opening paragraph for this chapter with quiet sensory grounding.');
    }

    return { systemInstruction, userPrompt: parts.join('\n') };
  }

  async callGemini(modelId, systemInstruction, userPrompt, signal) {
    const url = `${API_BASE}/models/${encodeURIComponent(modelId)}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': this.apiKey
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemInstruction }]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: this.activeMode === 'polish' ? 0.5 : 0.85,
          maxOutputTokens: this.activeLength === 'long' ? 1400 : this.activeLength === 'short' ? 450 : 850
        }
      })
    });

    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  async generate() {
    if (!this.apiKey) {
      this.onNotify('Add your Gemini API key above first (free from Google AI Studio)');
      this.keyInput.focus();
      return;
    }

    const { systemInstruction, userPrompt } = this.buildPrompt();
    this.isGenerating = true;
    this.abortCtrl = new AbortController();
    this.generateBtn.textContent = 'Stop';
    this.outputWrap.classList.add('visible');
    this.outputStatus.textContent = `Drafting with ${this.model}…`;
    this.outputBody.textContent = '';

    try {
      let attempt = await this.callGemini(this.model, systemInstruction, userPrompt, this.abortCtrl.signal);

      // Auto-recover if selected model was retired/404 by discovering live models for this key
      if (!attempt.ok && attempt.status === 404) {
        this.outputStatus.textContent = `Model ${this.model} unavailable — checking active models for your key…`;
        await this.refreshAvailableModels(true);
        attempt = await this.callGemini(this.model, systemInstruction, userPrompt, this.abortCtrl.signal);
      }

      if (!attempt.ok) {
        const msg = attempt.data?.error?.message || `HTTP ${attempt.status}`;
        this.outputStatus.textContent = `Gemini error (${attempt.status})`;
        this.outputBody.textContent = `${msg}\n\nCheck that your Gemini API key is valid and try clicking “Load Models” to pick an active model for your project.`;
        return;
      }

      const parts = attempt.data?.candidates?.[0]?.content?.parts || [];
      const text = parts
        .map((p) => p.text || '')
        .join('')
        .trim();

      if (!text) {
        const finish = attempt.data?.candidates?.[0]?.finishReason || 'EMPTY';
        this.outputStatus.textContent = `No draft returned (${finish})`;
        this.outputBody.textContent = 'Gemini returned an empty response. Try adjusting your direction or switching models.';
        return;
      }

      this.lastOutput = text;
      const wc = text.split(/\s+/).filter(Boolean).length;
      this.outputStatus.textContent = `${this.model} · ${wc} words`;
      this.outputBody.textContent = text;
    } catch (err) {
      if (err.name === 'AbortError') {
        this.outputStatus.textContent = 'Stopped';
      } else {
        this.outputStatus.textContent = 'Connection error';
        this.outputBody.textContent = `Could not reach Gemini API: ${err.message}`;
      }
    } finally {
      this.isGenerating = false;
      this.abortCtrl = null;
      this.generateBtn.textContent = 'Write with Gemini';
    }
  }

  proseToHtml(text) {
    const blocks = text
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);
    return blocks
      .map((b) => {
        const escaped = b
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
          .replace(/\n/g, '<br>');
        return `<p>${escaped}</p>`;
      })
      .join('');
  }
}
