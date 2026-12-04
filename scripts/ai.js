/* ==========================================================================
   COLORATURA — Universal Multi-Provider Literary Co-Writer
   Supports DeepSeek, OpenRouter (incl. free DeepSeek/Llama models), Groq
   (free tier), ChatGPT (OpenAI), Claude (Anthropic), Gemini (Google),
   Ollama/Local OpenAI servers, and any Custom OpenAI-compatible API.
   All API keys are stored strictly in this browser's localStorage.
   ========================================================================== */

import { store, stripHtml } from './state.js';

const STORAGE_PROVIDER = 'coloratura_ai_provider';
const STORAGE_KEYS = 'coloratura_ai_keys_v1';
const STORAGE_MODELS = 'coloratura_ai_models_v1';
const STORAGE_CUSTOM_URL = 'coloratura_ai_custom_url_v1';

export const AI_PROVIDERS = {
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    format: 'openai',
    endpoint: 'https://api.deepseek.com/chat/completions',
    modelsUrl: 'https://api.deepseek.com/models',
    keyPlaceholder: 'sk-…',
    keyRequired: true,
    keyLink: 'https://platform.deepseek.com/api_keys',
    keyLinkLabel: 'DeepSeek Platform',
    hint: 'Strong literary prose at very low cost. Uses DeepSeek-V3 / R1.',
    models: [
      { id: 'deepseek-chat', label: 'DeepSeek-V3 (deepseek-chat)' },
      { id: 'deepseek-reasoner', label: 'DeepSeek-R1 (deepseek-reasoner)' }
    ]
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter (Free Models)',
    format: 'openai',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    modelsUrl: 'https://openrouter.ai/api/v1/models',
    keyPlaceholder: 'sk-or-v1-…',
    keyRequired: true,
    keyLink: 'https://openrouter.ai/keys',
    keyLinkLabel: 'OpenRouter Keys (Free Tier)',
    hint: 'Access free DeepSeek, Llama, Gemma & paid Claude/GPT with one key.',
    models: [
      { id: 'deepseek/deepseek-chat:free', label: 'DeepSeek Chat (Free)' },
      { id: 'deepseek/deepseek-r1:free', label: 'DeepSeek R1 (Free)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B (Free)' },
      { id: 'google/gemma-3-27b-it:free', label: 'Gemma 3 27B (Free)' },
      { id: 'anthropic/claude-sonnet-4', label: 'Claude Sonnet 4 (via OpenRouter)' },
      { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (via OpenRouter)' }
    ]
  },
  groq: {
    id: 'groq',
    name: 'Groq (Free & Fast)',
    format: 'openai',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    modelsUrl: 'https://api.groq.com/openai/v1/models',
    keyPlaceholder: 'gsk_…',
    keyRequired: true,
    keyLink: 'https://console.groq.com/keys',
    keyLinkLabel: 'Groq Console (No Card Needed)',
    hint: 'Generous free tier with instant prose generation.',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
      { id: 'deepseek-r1-distill-llama-70b', label: 'DeepSeek R1 Distill 70B' }
    ]
  },
  openai: {
    id: 'openai',
    name: 'ChatGPT (OpenAI)',
    format: 'openai',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    modelsUrl: 'https://api.openai.com/v1/models',
    keyPlaceholder: 'sk-proj-…',
    keyRequired: true,
    keyLink: 'https://platform.openai.com/api-keys',
    keyLinkLabel: 'OpenAI API Keys',
    hint: 'Direct OpenAI Chat Completions API.',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini' },
      { id: 'gpt-4.1', label: 'GPT-4.1' }
    ]
  },
  anthropic: {
    id: 'anthropic',
    name: 'Claude (Anthropic)',
    format: 'anthropic',
    endpoint: 'https://api.anthropic.com/v1/messages',
    modelsUrl: null,
    keyPlaceholder: 'sk-ant-…',
    keyRequired: true,
    keyLink: 'https://console.anthropic.com/settings/keys',
    keyLinkLabel: 'Anthropic Console',
    hint: 'Direct browser access to Claude Messages API.',
    models: [
      { id: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4' },
      { id: 'claude-3-7-sonnet-latest', label: 'Claude 3.7 Sonnet' },
      { id: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku (Fast)' }
    ]
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini (Google)',
    format: 'gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta',
    modelsUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    keyPlaceholder: 'AIza…',
    keyRequired: true,
    keyLink: 'https://aistudio.google.com/apikey',
    keyLinkLabel: 'Google AI Studio',
    hint: 'Google Gemini REST API.',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' }
    ]
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama / Local (Free)',
    format: 'openai',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    modelsUrl: 'http://localhost:11434/v1/models',
    keyPlaceholder: 'Optional (leave blank for local Ollama)',
    keyRequired: false,
    keyLink: 'https://ollama.com',
    keyLinkLabel: 'Ollama (100% Free Local)',
    hint: 'Runs locally on your machine — zero billing, fully private.',
    models: [
      { id: 'deepseek-r1:8b', label: 'DeepSeek R1 8B (Local)' },
      { id: 'llama3.2', label: 'Llama 3.2 (Local)' },
      { id: 'qwen2.5:7b', label: 'Qwen 2.5 7B (Local)' },
      { id: 'mistral', label: 'Mistral (Local)' }
    ]
  },
  custom: {
    id: 'custom',
    name: 'Custom OpenAI-Compatible',
    format: 'openai',
    endpoint: '',
    modelsUrl: null,
    keyPlaceholder: 'API key (if required)',
    keyRequired: false,
    keyLink: null,
    keyLinkLabel: '',
    hint: 'Works with any OpenAI-compatible server (LM Studio, Together, xAI, Mistral, SiliconFlow, vLLM).',
    models: [
      { id: 'deepseek-chat', label: 'Custom Model' }
    ]
  }
};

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

function loadJsonMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    return {};
  }
}

export class UniversalCoWriter {
  constructor({ onNotify, onInsertHtml, onReplaceSelection, onSaveDarling }) {
    this.onNotify = onNotify;
    this.onInsertHtml = onInsertHtml;
    this.onReplaceSelection = onReplaceSelection;
    this.onSaveDarling = onSaveDarling;

    this.providerId = localStorage.getItem(STORAGE_PROVIDER) || 'deepseek';
    if (!AI_PROVIDERS[this.providerId]) this.providerId = 'deepseek';

    this.keys = loadJsonMap(STORAGE_KEYS);
    // Migrate legacy Gemini key if present
    const legacyGemini = localStorage.getItem('coloratura_gemini_api_key');
    if (legacyGemini && !this.keys.gemini) {
      this.keys.gemini = legacyGemini;
      localStorage.setItem(STORAGE_KEYS, JSON.stringify(this.keys));
    }

    this.savedModels = loadJsonMap(STORAGE_MODELS);
    this.customUrl = localStorage.getItem(STORAGE_CUSTOM_URL) || 'https://api.deepseek.com/chat/completions';
    this.discoveredModels = {};

    this.activeMode = 'continue';
    this.activeLength = 'medium';
    this.capturedSnippet = '';
    this.hasSelectionOrigin = false;
    this.lastOutput = '';
    this.isGenerating = false;
    this.abortCtrl = null;

    this.initUI();
  }

  getProvider() {
    return AI_PROVIDERS[this.providerId] || AI_PROVIDERS.deepseek;
  }

  getApiKey() {
    return (this.keys[this.providerId] || '').trim();
  }

  getActiveModel() {
    const prov = this.getProvider();
    return (this.savedModels[this.providerId] || prov.models[0]?.id || '').trim();
  }

  initUI() {
    this.providerSelect = document.getElementById('ai-provider-select');
    this.providerHint = document.getElementById('ai-provider-hint');
    this.keyInput = document.getElementById('ai-api-key');
    this.keyStatus = document.getElementById('ai-key-status');
    this.customUrlRow = document.getElementById('ai-custom-url-row');
    this.customUrlInput = document.getElementById('ai-custom-url');
    this.modelSelect = document.getElementById('ai-model-select');
    this.modelCustomInput = document.getElementById('ai-model-custom');
    this.snippetInput = document.getElementById('ai-snippet-input');
    this.snippetMeta = document.getElementById('ai-snippet-meta');
    this.instructionInput = document.getElementById('ai-instruction-input');
    this.includeBibleCheck = document.getElementById('ai-include-bible');
    this.includePrecedingCheck = document.getElementById('ai-include-preceding');
    this.generateBtn = document.getElementById('ai-generate-btn');
    this.outputWrap = document.getElementById('ai-output-wrap');
    this.outputBody = document.getElementById('ai-output-body');
    this.outputStatus = document.getElementById('ai-output-status');
    this.replaceBtn = document.getElementById('ai-replace-btn');

    if (!this.providerSelect) return;

    // Populate provider selector
    this.providerSelect.innerHTML = Object.values(AI_PROVIDERS)
      .map((p) => `<option value="${p.id}" ${p.id === this.providerId ? 'selected' : ''}>${p.name}</option>`)
      .join('');

    this.providerSelect.addEventListener('change', () => {
      this.providerId = this.providerSelect.value;
      localStorage.setItem(STORAGE_PROVIDER, this.providerId);
      this.syncProviderUI();
    });

    // Custom URL persistence (for Custom OpenAI-compatible or Ollama override)
    this.customUrlInput.value = this.customUrl;
    this.customUrlInput.addEventListener('input', () => {
      this.customUrl = this.customUrlInput.value.trim();
      localStorage.setItem(STORAGE_CUSTOM_URL, this.customUrl);
    });

    // Save API key
    document.getElementById('ai-save-key-btn').addEventListener('click', async () => {
      const key = this.keyInput.value.trim();
      if (key) {
        this.keys[this.providerId] = key;
      } else {
        delete this.keys[this.providerId];
      }
      localStorage.setItem(STORAGE_KEYS, JSON.stringify(this.keys));
      this.updateKeyStatus();
      const prov = this.getProvider();
      this.onNotify(key ? `${prov.name} API key saved locally` : `${prov.name} API key cleared`);
      if (key && prov.modelsUrl) {
        await this.refreshAvailableModels(true);
      }
    });

    document.getElementById('ai-toggle-key-vis').addEventListener('click', (e) => {
      const isPwd = this.keyInput.type === 'password';
      this.keyInput.type = isPwd ? 'text' : 'password';
      e.currentTarget.textContent = isPwd ? 'Hide' : 'Show';
    });

    document.getElementById('ai-refresh-models-btn').addEventListener('click', () => {
      this.refreshAvailableModels(false);
    });

    this.modelSelect.addEventListener('change', () => {
      const val = this.modelSelect.value;
      this.savedModels[this.providerId] = val;
      this.modelCustomInput.value = val;
      localStorage.setItem(STORAGE_MODELS, JSON.stringify(this.savedModels));
    });

    this.modelCustomInput.addEventListener('input', () => {
      const val = this.modelCustomInput.value.trim();
      if (val) {
        this.savedModels[this.providerId] = val;
        localStorage.setItem(STORAGE_MODELS, JSON.stringify(this.savedModels));
      }
    });

    // Snippet capture controls
    document.getElementById('ai-grab-selection-btn').addEventListener('click', () => {
      this.captureFromEditor(false);
    });

    document.getElementById('ai-grab-recent-btn').addEventListener('click', () => {
      this.captureRecentParagraphs();
    });

    document.getElementById('ai-clear-snippet-btn').addEventListener('click', () => {
      this.capturedSnippet = '';
      this.hasSelectionOrigin = false;
      this.snippetInput.value = '';
      this.updateSnippetMeta();
    });

    this.snippetInput.addEventListener('input', () => {
      this.capturedSnippet = this.snippetInput.value;
      this.updateSnippetMeta();
    });

    // Modes & Length chips
    document.querySelectorAll('[data-ai-mode]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeMode = chip.dataset.aiMode;
        document.querySelectorAll('[data-ai-mode]').forEach((c) => c.classList.toggle('active', c === chip));
        this.updatePlaceholderForMode();
      });
    });

    document.querySelectorAll('[data-ai-len]').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.activeLength = chip.dataset.aiLen;
        document.querySelectorAll('[data-ai-len]').forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    // Generate / Stop
    this.generateBtn.addEventListener('click', () => {
      if (this.isGenerating && this.abortCtrl) {
        this.abortCtrl.abort();
        return;
      }
      this.generate();
    });

    this.instructionInput.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        this.generate();
      }
    });

    // Proof Slip Actions
    document.getElementById('ai-insert-btn').addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onInsertHtml(this.proseToHtml(this.lastOutput));
      this.onNotify('Draft placed onto your page (Ctrl+Z to undo)');
    });

    this.replaceBtn.addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onReplaceSelection(this.proseToHtml(this.lastOutput));
      this.onNotify('Replaced snippet with draft (Ctrl+Z to undo)');
    });

    document.getElementById('ai-vault-btn').addEventListener('click', () => {
      if (!this.lastOutput) return;
      this.onSaveDarling(this.lastOutput.trim());
    });

    document.getElementById('ai-copy-btn').addEventListener('click', async () => {
      if (!this.lastOutput) return;
      try {
        await navigator.clipboard.writeText(this.lastOutput);
        this.onNotify('Copied draft to clipboard');
      } catch {
        this.onNotify('Select the text in the proof slip to copy');
      }
    });

    document.getElementById('ai-retry-btn').addEventListener('click', () => this.generate());

    document.getElementById('ai-discard-btn').addEventListener('click', () => {
      this.lastOutput = '';
      this.outputWrap.classList.remove('visible');
    });

    this.syncProviderUI();
    this.updatePlaceholderForMode();
    this.updateSnippetMeta();
  }

  syncProviderUI() {
    const prov = this.getProvider();
    this.keyInput.value = this.getApiKey();
    this.keyInput.placeholder = prov.keyPlaceholder;

    if (prov.keyLink) {
      this.providerHint.innerHTML = `${prov.hint} Get key: <a href="${prov.keyLink}" target="_blank" rel="noopener" style="color:var(--accent-strong);">${prov.keyLinkLabel}</a>.`;
    } else {
      this.providerHint.textContent = prov.hint;
    }

    // Show custom endpoint input for Custom or Ollama
    const showEndpoint = this.providerId === 'custom' || this.providerId === 'ollama';
    this.customUrlRow.style.display = showEndpoint ? 'flex' : 'none';
    if (this.providerId === 'ollama' && (!this.customUrl || !this.customUrl.includes('localhost'))) {
      this.customUrlInput.value = prov.endpoint;
    } else if (this.providerId === 'custom') {
      this.customUrlInput.value = this.customUrl;
    }

    this.renderModelOptions();
    this.updateKeyStatus();
    if (!this.isGenerating) {
      this.generateBtn.textContent = `Write with ${prov.name.split(' ')[0]}`;
    }
  }

  updateKeyStatus() {
    const prov = this.getProvider();
    const key = this.getApiKey();
    if (!prov.keyRequired && !key) {
      this.keyStatus.textContent = 'No key needed';
    } else if (key) {
      this.keyStatus.textContent = `Key ready (…${key.slice(-4)})`;
    } else {
      this.keyStatus.textContent = 'No key set';
    }
  }

  renderModelOptions() {
    const prov = this.getProvider();
    const baseList = this.discoveredModels[this.providerId]?.length
      ? this.discoveredModels[this.providerId]
      : prov.models;
    const active = this.getActiveModel();
    const seen = new Set();
    const list = [];
    for (const m of baseList) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        list.push(m);
      }
    }
    if (active && !seen.has(active)) {
      list.unshift({ id: active, label: active });
    }
    this.modelSelect.innerHTML = list
      .map((m) => `<option value="${m.id}" ${m.id === active ? 'selected' : ''}>${m.label}</option>`)
      .join('');
    this.modelCustomInput.value = active;
  }

  async refreshAvailableModels(silent = false) {
    const prov = this.getProvider();
    if (!prov.modelsUrl) {
      if (!silent) this.onNotify(`${prov.name} uses manual model IDs — pick from presets or type any model slug`);
      return;
    }
    const key = this.getApiKey();
    if (prov.keyRequired && !key) {
      if (!silent) this.onNotify(`Save a ${prov.name} API key first`);
      return;
    }

    try {
      const headers = {};
      if (prov.format === 'gemini') {
        headers['x-goog-api-key'] = key;
      } else if (key) {
        headers.Authorization = `Bearer ${key}`;
      }
      const res = await fetch(prov.modelsUrl, { headers });
      if (!res.ok) {
        if (!silent) this.onNotify(`Could not load models (HTTP ${res.status})`);
        return;
      }
      const data = await res.json();
      let models = [];
      if (prov.format === 'gemini') {
        models = (data.models || [])
          .filter((m) => m.supportedGenerationMethods?.includes('generateContent') && /gemini/i.test(m.name))
          .map((m) => {
            const id = m.name.replace(/^models\//, '');
            return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
          });
      } else {
        models = (data.data || [])
          .map((m) => ({ id: m.id, label: m.name ? `${m.name} (${m.id})` : m.id }))
          .filter((m) => m.id && !/whisper|tts|embedding|dall-e|moderation/i.test(m.id))
          .slice(0, 60);
      }

      if (models.length) {
        this.discoveredModels[this.providerId] = models;
        if (!models.some((m) => m.id === this.getActiveModel())) {
          this.savedModels[this.providerId] = models[0].id;
          localStorage.setItem(STORAGE_MODELS, JSON.stringify(this.savedModels));
        }
        this.renderModelOptions();
        if (!silent) this.onNotify(`Loaded ${models.length} models from ${prov.name}`);
      }
    } catch {
      if (!silent) this.onNotify(`Could not reach ${prov.name} model list — you can still type any model ID`);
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
      this.onNotify('Captured highlighted snippet');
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
      this.snippetMeta.textContent = 'Auto context';
      if (this.replaceBtn) this.replaceBtn.style.display = 'none';
      return;
    }
    const wc = text.split(/\s+/).filter(Boolean).length;
    this.snippetMeta.textContent = this.hasSelectionOrigin
      ? `Selected · ${wc}w`
      : `Context · ${wc}w`;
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
      custom: 'Tell the co-writer exactly what to write based on your snippet…'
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

  async callProvider(systemInstruction, userPrompt, signal) {
    const prov = this.getProvider();
    const key = this.getApiKey();
    const model = this.modelCustomInput.value.trim() || this.getActiveModel();
    const maxTokens = this.activeLength === 'long' ? 1400 : this.activeLength === 'short' ? 450 : 850;
    const temperature = this.activeMode === 'polish' ? 0.5 : 0.85;

    // 1. Anthropic Claude Messages API
    if (prov.format === 'anthropic') {
      const res = await fetch(prov.endpoint, {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          temperature,
          system: systemInstruction,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const text = (data.content || []).map((b) => b.text || '').join('').trim();
      return { text, model };
    }

    // 2. Google Gemini REST API
    if (prov.format === 'gemini') {
      const url = `${prov.endpoint}/models/${encodeURIComponent(model)}:generateContent`;
      const res = await fetch(url, {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature, maxOutputTokens: maxTokens }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `HTTP ${res.status}`);
      }
      const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
      return { text, model };
    }

    // 3. OpenAI-Compatible Chat Completions (DeepSeek, OpenRouter, Groq, OpenAI, Ollama, Custom)
    const endpoint =
      this.providerId === 'custom' || this.providerId === 'ollama'
        ? this.customUrlInput.value.trim() || prov.endpoint
        : prov.endpoint;

    if (!endpoint) {
      throw new Error('Enter a valid OpenAI-compatible chat completions endpoint URL.');
    }

    const headers = { 'Content-Type': 'application/json' };
    if (key) headers.Authorization = `Bearer ${key}`;
    if (this.providerId === 'openrouter') {
      headers['HTTP-Referer'] = window.location.origin;
      headers['X-Title'] = 'Coloratura';
    }

    const body = {
      model,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: maxTokens
    };
    // DeepSeek-R1 reasoner ignores/rejects temperature in some setups
    if (!/reasoner|o1|o3/i.test(model)) {
      body.temperature = temperature;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      signal,
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error?.message || data?.message || `HTTP ${res.status}`);
    }
    const rawText = data?.choices?.[0]?.message?.content || '';
    // Strip <think>...</think> blocks if a reasoning model emits inline tags
    const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    return { text: cleaned, model };
  }

  async generate() {
    const prov = this.getProvider();
    if (prov.keyRequired && !this.getApiKey()) {
      this.onNotify(`Add your ${prov.name} API key first (or switch to OpenRouter Free / Groq / Ollama Local)`);
      this.keyInput.focus();
      return;
    }

    const { systemInstruction, userPrompt } = this.buildPrompt();
    const modelLabel = this.modelCustomInput.value.trim() || this.getActiveModel();
    this.isGenerating = true;
    this.abortCtrl = new AbortController();
    this.generateBtn.textContent = 'Stop';
    this.outputWrap.classList.add('visible');
    this.outputStatus.textContent = `Drafting with ${modelLabel}…`;
    this.outputBody.textContent = '';

    try {
      const { text, model } = await this.callProvider(systemInstruction, userPrompt, this.abortCtrl.signal);
      if (!text) {
        this.outputStatus.textContent = 'Empty response';
        this.outputBody.textContent = 'The model returned no text. Try adjusting your direction or choosing another model.';
        return;
      }

      this.lastOutput = text;
      const wc = text.split(/\s+/).filter(Boolean).length;
      this.outputStatus.textContent = `${model} · ${wc} words`;
      this.outputBody.textContent = text;
    } catch (err) {
      if (err.name === 'AbortError') {
        this.outputStatus.textContent = 'Stopped';
      } else {
        this.outputStatus.textContent = `${prov.name} error`;
        this.outputBody.textContent = `${err.message}\n\nTip: Check your API key & model ID, or try OpenRouter (free DeepSeek models), Groq (free tier), or Ollama (free local).`;
      }
    } finally {
      this.isGenerating = false;
      this.abortCtrl = null;
      this.generateBtn.textContent = `Write with ${prov.name.split(' ')[0]}`;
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
