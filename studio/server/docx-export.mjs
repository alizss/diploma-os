import fs from 'node:fs/promises';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { listChapters, readContext, safeResolve } from './workspace.mjs';

function parseInlineRuns(text, font, sizeHalfPt) {
  const runs = [];
  // Handles **bold**, *italic*, `code`
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun({ text: text.slice(lastIndex, match.index), font, size: sizeHalfPt }));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      runs.push(new TextRun({ text: token.slice(2, -2), bold: true, font, size: sizeHalfPt }));
    } else if (token.startsWith('*') && token.endsWith('*')) {
      runs.push(new TextRun({ text: token.slice(1, -1), italics: true, font, size: sizeHalfPt }));
    } else if (token.startsWith('`') && token.endsWith('`')) {
      runs.push(new TextRun({ text: token.slice(1, -1), font: 'Consolas', size: sizeHalfPt - 2 }));
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    runs.push(new TextRun({ text: text.slice(lastIndex), font, size: sizeHalfPt }));
  }

  return runs.length > 0 ? runs : [new TextRun({ text: '', font, size: sizeHalfPt })];
}

function buildTable(lines, font, sizeHalfPt) {
  const parsedRows = lines
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim())
    )
    .filter((cells, idx) => !(idx === 1 && cells.every((c) => /^:?-{2,}:?$/.test(c))));

  if (parsedRows.length === 0) return null;

  const colCount = Math.max(...parsedRows.map((r) => r.length));
  const tableRows = parsedRows.map((cells, rowIdx) => {
    const isHeader = rowIdx === 0;
    const padded = Array.from({ length: colCount }, (_, i) => cells[i] || '');
    return new TableRow({
      tableHeader: isHeader,
      children: padded.map(
        (cellText) =>
          new TableCell({
            shading: isHeader ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F7' } : undefined,
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                spacing: { line: 276, after: 40 },
                children: isHeader
                  ? [new TextRun({ text: cellText.replace(/\*\*/g, ''), bold: true, font, size: sizeHalfPt - 2 })]
                  : parseInlineRuns(cellText, font, sizeHalfPt - 2),
              }),
            ],
          })
      ),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: '888888' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'D1D1D6' },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: tableRows,
  });
}

function markdownToDocxNodes(md, { font, fontSizePt, lineSpacing }) {
  const nodes = [];
  const sizeHalfPt = Math.round(fontSizePt * 2);
  const lineTwips = Math.round(lineSpacing * 240);
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  let inCodeBlock = false;
  let codeLines = [];

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        nodes.push(
          new Paragraph({
            spacing: { before: 120, after: 120, line: 240 },
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F5F5F7' },
            children: [new TextRun({ text: codeLines.join('\n'), font: 'Consolas', size: sizeHalfPt - 4 })],
          })
        );
      }
      i++;
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      i++;
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const table = buildTable(tableLines, font, sizeHalfPt);
      if (table) {
        nodes.push(table);
        nodes.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
      }
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const headingMap = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4];
      const sizeMap = [sizeHalfPt + 8, sizeHalfPt + 4, sizeHalfPt + 2, sizeHalfPt];
      nodes.push(
        new Paragraph({
          heading: headingMap[level - 1],
          spacing: { before: level === 1 ? 320 : 220, after: 120, line: lineTwips },
          children: [new TextRun({ text, bold: true, font, size: sizeMap[level - 1], color: '111111' })],
        })
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteText = line.trim().replace(/^>\s*/, '');
      nodes.push(
        new Paragraph({
          indent: { left: 480 },
          spacing: { before: 80, after: 120, line: lineTwips },
          children: [new TextRun({ text: quoteText, italics: true, font, size: sizeHalfPt, color: '444444' })],
        })
      );
      i++;
      continue;
    }

    // Bullet list
    const ulMatch = line.match(/^\s*[-*•]\s+(.+)$/);
    if (ulMatch) {
      nodes.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 80, line: lineTwips },
          alignment: AlignmentType.JUSTIFIED,
          children: parseInlineRuns(ulMatch[1], font, sizeHalfPt),
        })
      );
      i++;
      continue;
    }

    // Ordered list
    const olMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (olMatch) {
      nodes.push(
        new Paragraph({
          indent: { left: 360 },
          spacing: { after: 80, line: lineTwips },
          alignment: AlignmentType.JUSTIFIED,
          children: parseInlineRuns(line.trim(), font, sizeHalfPt),
        })
      );
      i++;
      continue;
    }

    // Standard academic paragraph
    nodes.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { after: 140, line: lineTwips },
        children: parseInlineRuns(line.trim(), font, sizeHalfPt),
      })
    );
    i++;
  }

  return nodes;
}

export async function exportThesisDocx(rootDir, options = {}) {
  const font = options.font || 'Times New Roman';
  const fontSizePt = Number(options.fontSize) || 12;
  const lineSpacing = Number(options.lineSpacing) || 1.5;
  const singleChapter = options.chapterFile || null;

  const { meta } = await readContext(rootDir);
  const allChapters = await listChapters(rootDir);
  const selected = singleChapter ? allChapters.filter((c) => c.file === singleChapter) : allChapters;

  if (selected.length === 0) {
    throw new Error('No chapters available to export');
  }

  const children = [];

  // Title page (when exporting full thesis)
  if (!singleChapter) {
    const uni = meta.university || 'Univerza / Fakulteta';
    const program = meta.program || 'Študijski program';
    const title = meta.titleLocal || meta.titleEn || 'Zaključno delo';
    const advisor = meta.advisor || '';
    const year = new Date().getFullYear();

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 120 },
        children: [new TextRun({ text: uni.toUpperCase(), bold: true, font, size: 28 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 1800 },
        children: [new TextRun({ text: program, font, size: 24, color: '444444' })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 600, after: 320 },
        children: [new TextRun({ text: title, bold: true, font, size: 36 })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 2200 },
        children: [new TextRun({ text: 'Zaključno delo', font, size: 24, color: '555555' })],
      })
    );

    if (advisor) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { after: 120 },
          children: [new TextRun({ text: `Mentor: ${advisor}`, font, size: 24 })],
        })
      );
    }

    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1400 },
        children: [new TextRun({ text: String(year), font, size: 24 })],
      }),
      new Paragraph({ children: [new PageBreak()] })
    );
  }

  for (let idx = 0; idx < selected.length; idx++) {
    const ch = selected[idx];
    const md = await fs.readFile(safeResolve(rootDir, '04_Poglavja', ch.file), 'utf8');
    if (idx > 0) {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    }
    children.push(...markdownToDocxNodes(md, { font, fontSizePt, lineSpacing }));
  }

  const doc = new Document({
    creator: 'Diploma OS Studio',
    title: meta.titleLocal || meta.titleEn || 'Diploma OS Thesis',
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 1417, right: 1417, bottom: 1417, left: 1417 }, // 2.5cm
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: [PageNumber.CURRENT], font, size: 20, color: '666666' })],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const exportsDir = safeResolve(rootDir, '06_Oddaja_in_zagovor');
  await fs.mkdir(exportsDir, { recursive: true });

  // Find next version number
  const existing = await fs.readdir(exportsDir);
  const baseSlug = singleChapter
    ? singleChapter.replace(/\.md$/i, '')
    : 'Diplomska_naloga';
  let version = 1;
  while (existing.includes(`${baseSlug}_v${version}.docx`)) {
    version++;
  }
  const fileName = `${baseSlug}_v${version}.docx`;
  const fullPath = safeResolve(exportsDir, fileName);
  await fs.writeFile(fullPath, buffer);

  return {
    fileName,
    relativePath: path.join('06_Oddaja_in_zagovor', fileName),
    size: buffer.length,
    chaptersIncluded: selected.length,
    buffer,
  };
}
