import { marked } from 'marked';
import TurndownService from 'turndown';

marked.setOptions({
  gfm: true,
  breaks: false,
});

const turndown = new TurndownService({
  headingStyle: 'atx',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
  strongDelimiter: '**',
});

// Prevent turndown from escaping numbered headings like "1. Uvod" -> "1\. Uvod"
const originalEscape = turndown.escape.bind(turndown);
turndown.escape = (str: string) => {
  return originalEscape(str).replace(/^(\d+)\\\.\s/gm, '$1. ');
};

// Clean ATX headings without escaped dots
turndown.addRule('cleanHeading', {
  filter: ['h1', 'h2', 'h3', 'h4'],
  replacement: (content, node) => {
    const level = Number(node.nodeName.charAt(1)) || 1;
    const clean = content.replace(/\\([.()\-])/g, '$1').trim();
    return `\n\n${'#'.repeat(level)} ${clean}\n\n`;
  },
});

// Preserve clean Markdown tables when converting TipTap HTML back to .md
turndown.addRule('gfmTable', {
  filter: 'table',
  replacement: (_content, node) => {
    const table = node as HTMLTableElement;
    const rows = Array.from(table.querySelectorAll('tr'));
    if (rows.length === 0) return '';

    const matrix = rows.map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((cell) =>
        (cell.textContent || '').replace(/\n+/g, ' ').replace(/\|/g, '\\|').trim()
      )
    );

    const colCount = Math.max(...matrix.map((r) => r.length));
    const lines = matrix.map((row) => {
      const padded = Array.from({ length: colCount }, (_, i) => row[i] || '');
      return `| ${padded.join(' | ')} |`;
    });

    if (lines.length >= 1) {
      const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
      lines.splice(1, 0, sep);
    }

    return `\n\n${lines.join('\n')}\n\n`;
  },
});

turndown.addRule('underline', {
  filter: 'u',
  replacement: (content) => content,
});

export function markdownToHtml(md: string): string {
  if (!md || !md.trim()) return '<p></p>';
  return marked.parse(md, { async: false }) as string;
}

export function htmlToMarkdown(html: string): string {
  if (!html) return '';
  return turndown.turndown(html).replace(/^(#{1,4}\s+\d+)\\\.\s+/gm, '$1. ').trim() + '\n';
}

export function countWordsFromText(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Copies Markdown as clean Rich Text (text/html + text/plain) so pasting (Cmd+V / Ctrl+V)
 * into a faculty's official Word (.docx) template preserves Headings, Bold, Italic, Lists,
 * and real Word Tables while inheriting the template's exact fonts & margins.
 */
export async function copyMarkdownForWord(md: string): Promise<void> {
  const bodyHtml = markdownToHtml(md);
  const wordHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; }
    h1, h2, h3 { font-weight: bold; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #888; padding: 4pt 6pt; text-align: left; }
    th { background: #f2f2f2; font-weight: bold; }
  </style></head><body>${bodyHtml}</body></html>`;

  const plainText = md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();

  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const item = new ClipboardItem({
      'text/html': new Blob([wordHtml], { type: 'text/html' }),
      'text/plain': new Blob([plainText], { type: 'text/plain' }),
    });
    await navigator.clipboard.write([item]);
  } else {
    await navigator.clipboard.writeText(plainText);
  }
}
