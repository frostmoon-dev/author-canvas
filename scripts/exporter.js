/* ==========================================================================
   COLORATURA — Multi-Format Manuscript Exporter & Importer
   Exports: Typeset HTML Book, Clean Markdown (.md), Plain Text (.txt),
   Word Document (.doc), Full Backup (.json), and Print / PDF.
   Imports: .md, .txt, and .json project backups.
   ========================================================================== */

import { store, stripHtml } from './state.js';
import { getEditionByTheme } from './editions.js';

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slugify(text) {
  return (text || 'manuscript')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'manuscript';
}

function htmlToMarkdown(html) {
  const div = document.createElement('div');
  div.innerHTML = html || '';
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent;
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.tagName.toLowerCase();
    const inner = Array.from(node.childNodes).map(walk).join('');
    switch (tag) {
      case 'h1': return `\n# ${inner.trim()}\n\n`;
      case 'h2': return `\n## ${inner.trim()}\n\n`;
      case 'h3': return `\n### ${inner.trim()}\n\n`;
      case 'p': return `${inner.trim()}\n\n`;
      case 'br': return '\n';
      case 'strong':
      case 'b': return `**${inner}**`;
      case 'em':
      case 'i': return `*${inner}*`;
      case 'code': return `\`${inner}\``;
      case 'pre': return `\n\`\`\`\n${inner.trim()}\n\`\`\`\n\n`;
      case 'blockquote': return `\n> ${inner.trim().replace(/\n/g, '\n> ')}\n\n`;
      case 'ul': return `\n${inner}\n`;
      case 'ol': return `\n${inner}\n`;
      case 'li': {
        const cb = node.querySelector('input[type="checkbox"]');
        if (cb) return `- [${cb.checked ? 'x' : ' '}] ${inner.trim()}\n`;
        return `- ${inner.trim()}\n`;
      }
      case 'hr': return `\n---\n\n`;
      case 'div':
        if (node.classList.contains('scene-break')) return `\n* * *\n\n`;
        if (node.classList.contains('block-epigraph')) return `\n> *${inner.trim()}*\n\n`;
        if (node.classList.contains('block-callout')) return `\n> **Note:** ${inner.trim()}\n\n`;
        return `${inner}\n\n`;
      default:
        return inner;
    }
  };
  return walk(div).replace(/\n{3,}/g, '\n\n').trim();
}

export function exportAsHtml() {
  const ms = store.getActiveManuscript();
  const { headingFont, bodyFont } = store.state.typography;
  const ed = getEditionByTheme(store.state.theme);
  const hEnc = headingFont.replace(/ /g, '+');
  const bEnc = bodyFont.replace(/ /g, '+');

  const chaptersHtml = ms.chapters
    .map(
      (ch) => `
      <section class="chapter">
        <h1>${ch.title}</h1>
        ${ch.subtitle ? `<p class="subtitle">${ch.subtitle}</p>` : ''}
        <div class="chapter-body">${ch.content}</div>
      </section>`
    )
    .join('\n<hr class="chapter-rule">\n');

  const doc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${ms.title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=${hEnc}:ital,wght@0,400;0,600;1,400&family=${bEnc}:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <style>
    body { background: ${ed.previewBg}; color: ${ed.previewInk}; font-family: '${bodyFont}', Georgia, serif; font-size: 19px; line-height: 1.78; margin: 0; padding: 64px 24px; }
    main { max-width: 64ch; margin: 0 auto; }
    h1, h2, h3 { font-family: '${headingFont}', Georgia, serif; font-weight: 400; letter-spacing: -0.01em; }
    .subtitle { font-style: italic; opacity: 0.78; margin-top: -8px; margin-bottom: 32px; }
    blockquote { border-top: 1px solid ${ed.previewBorder}; border-bottom: 1px solid ${ed.previewBorder}; margin: 1.5em 1em; padding: 14px 8px; font-style: italic; opacity: 0.86; }
    .block-epigraph { text-align: right; font-style: italic; opacity: 0.84; border-bottom: 1px solid ${ed.previewBorder}; padding-bottom: 10px; margin-bottom: 2em; }
    .block-verse { margin-left: 1.8em; white-space: pre-wrap; font-style: italic; }
    .scene-break { text-align: center; letter-spacing: 0.6em; color: ${ed.previewAccent}; margin: 2em 0; }
    .drop-cap::first-letter { font-family: '${headingFont}', Georgia, serif; float: left; font-size: 3.6em; line-height: 0.82; padding: 4px 10px 0 0; color: ${ed.previewAccent}; }
    .chapter-rule { border: none; border-top: 1px solid ${ed.previewBorder}; width: 35%; margin: 4em auto; }
  </style>
</head>
<body>
  <main>
    ${chaptersHtml}
  </main>
</body>
</html>`;

  triggerDownload(`${slugify(ms.title)}.html`, doc, 'text/html;charset=utf-8');
}

export function exportAsMarkdown() {
  const ms = store.getActiveManuscript();
  const body = ms.chapters
    .map((ch) => `# ${ch.title}\n${ch.subtitle ? `*${ch.subtitle}*\n` : ''}\n${htmlToMarkdown(ch.content)}`)
    .join('\n\n---\n\n');
  triggerDownload(`${slugify(ms.title)}.md`, `# ${ms.title}\n\n${body}\n`, 'text/markdown;charset=utf-8');
}

export function exportAsPlainText() {
  const ms = store.getActiveManuscript();
  const body = ms.chapters
    .map((ch) => `${ch.title.toUpperCase()}\n${ch.subtitle ? ch.subtitle + '\n' : ''}\n${stripHtml(ch.content)}`)
    .join('\n\n* * *\n\n');
  triggerDownload(`${slugify(ms.title)}.txt`, `${ms.title}\n${'='.repeat(ms.title.length)}\n\n${body}\n`, 'text/plain;charset=utf-8');
}

export function exportAsWordDoc() {
  const ms = store.getActiveManuscript();
  const chaptersHtml = ms.chapters
    .map((ch) => `<h1>${ch.title}</h1>${ch.subtitle ? `<p><em>${ch.subtitle}</em></p>` : ''}${ch.content}`)
    .join('<br style="page-break-before: always;">');
  const wordHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word'><head><meta charset='utf-8'><title>${ms.title}</title></head><body style="font-family: Georgia, serif; font-size: 12pt; line-height: 1.6; color: #2D2322;">${chaptersHtml}</body></html>`;
  triggerDownload(`${slugify(ms.title)}.doc`, wordHtml, 'application/msword;charset=utf-8');
}

export function exportAsJsonBackup() {
  const ms = store.getActiveManuscript();
  triggerDownload(`${slugify(ms.title)}-coloratura.json`, JSON.stringify(ms, null, 2), 'application/json;charset=utf-8');
}

export async function importManuscriptFile(file) {
  const text = await file.text();
  if (file.name.endsWith('.json')) {
    const parsed = JSON.parse(text);
    if (parsed && Array.isArray(parsed.chapters)) {
      store.state.manuscripts.push(parsed);
      store.state.activeManuscriptId = parsed.id;
      store.emit('manuscript-change');
      return `Imported manuscript “${parsed.title}”`;
    }
  }
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (p.startsWith('### ')) return `<h3>${p.slice(4)}</h3>`;
      if (p.startsWith('## ')) return `<h2>${p.slice(3)}</h2>`;
      if (p.startsWith('# ')) return `<h1>${p.slice(2)}</h1>`;
      if (p.startsWith('> ')) return `<blockquote>${p.slice(2)}</blockquote>`;
      return `<p>${p.replace(/\n/g, '<br>')}</p>`;
    })
    .join('');

  const title = file.name.replace(/\.(md|txt)$/i, '');
  store.addChapter(title, paragraphs || '<p><br></p>');
  return `Imported “${title}” as a new chapter`;
}
