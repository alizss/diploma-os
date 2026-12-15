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
  return turndown.turndown(html).trim() + '\n';
}

export function countWordsFromText(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}
