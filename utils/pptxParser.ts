import JSZip from 'jszip';

export const PPTX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.presentationml.presentation';

export interface PptxTextLine {
  text: string;
  level: number;
  isBullet: boolean;
}

export interface PptxTable {
  rows: string[][];
}

export interface PptxSlide {
  slideNumber: number;
  title: string;
  subtitle?: string;
  bodyLines: PptxTextLine[];
  tables: PptxTable[];
  notes: string;
  headersFooters: string[];
}

export interface ParsedPptx {
  slides: PptxSlide[];
  formattedMarkdown: string;
  formattedPlainText: string;
}

export const isPptxFile = (fileOrMime: { name?: string; type?: string } | string): boolean => {
  if (typeof fileOrMime === 'string') {
    const lower = fileOrMime.toLowerCase();
    return (
      lower === PPTX_MIME_TYPE ||
      lower.includes('presentationml') ||
      lower.endsWith('.pptx')
    );
  }
  const typeLower = (fileOrMime.type || '').toLowerCase();
  const nameLower = (fileOrMime.name || '').toLowerCase();
  return (
    typeLower === PPTX_MIME_TYPE ||
    typeLower.includes('presentationml') ||
    nameLower.endsWith('.pptx')
  );
};

const decodeXmlEntities = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
};

const getAttr = (attrs: string, attrName: string): string | undefined => {
  const escaped = attrName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const match = attrs.match(regex);
  if (!match) return undefined;
  return decodeXmlEntities(match[1] ?? match[2] ?? '');
};

/**
 * Finds all top-level (non-nested) occurrences of `<tagName ...>...</tagName>`
 * or self-closing `<tagName .../>` within `xml`, handling nested tags with the same name.
 */
const findTopLevelElements = (
  xml: string,
  tagName: string
): Array<{ attrs: string; inner: string; raw: string }> => {
  const results: Array<{ attrs: string; inner: string; raw: string }> = [];
  const escapedTag = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tokenRegex = new RegExp(`<(\\/?)${escapedTag}(?=[\\s/>])([^>]*)>`, 'g');

  let depth = 0;
  let startIdx = -1;
  let startAttrs = '';
  let openEndIdx = -1;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(xml)) !== null) {
    const isClosing = match[1] === '/';
    const attrs = match[2] || '';
    const isSelfClosing = !isClosing && attrs.trimEnd().endsWith('/');

    if (!isClosing) {
      if (isSelfClosing) {
        if (depth === 0) {
          results.push({
            attrs: attrs.slice(0, attrs.lastIndexOf('/')),
            inner: '',
            raw: match[0],
          });
        }
      } else {
        if (depth === 0) {
          startIdx = match.index;
          startAttrs = attrs;
          openEndIdx = match.index + match[0].length;
        }
        depth++;
      }
    } else if (depth > 0) {
      depth--;
      if (depth === 0 && startIdx >= 0) {
        const inner = xml.slice(openEndIdx, match.index);
        const raw = xml.slice(startIdx, match.index + match[0].length);
        results.push({ attrs: startAttrs, inner, raw });
        startIdx = -1;
      }
    }
  }

  return results;
};

const extractParagraphs = (txBodyXml: string): PptxTextLine[] => {
  const lines: PptxTextLine[] = [];
  const paragraphs = findTopLevelElements(txBodyXml, 'a:p');

  for (const p of paragraphs) {
    const pPrList = findTopLevelElements(p.inner, 'a:pPr');
    const pPrAttrs = pPrList[0]?.attrs || '';
    const pPrInner = pPrList[0]?.inner || '';
    const lvlRaw = getAttr(pPrAttrs, 'lvl');
    const level = lvlRaw ? Math.max(0, parseInt(lvlRaw, 10) || 0) : 0;

    const hasBuNone = /<a:buNone(?:\s|>|\/)/.test(pPrInner);
    const hasExplicitBullet =
      !hasBuNone &&
      (/<a:buChar(?:\s|>|\/)/.test(pPrInner) ||
        /<a:buAutoNum(?:\s|>|\/)/.test(pPrInner) ||
        /<a:buBlip(?:\s|>|\/)/.test(pPrInner) ||
        level > 0);

    // Extract runs (<a:t>) and line breaks (<a:br>) in document order
    const tokenRegex = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>|<a:br(?:\s[^>]*)?\/?>/g;
    let buf = '';
    let token: RegExpExecArray | null;
    while ((token = tokenRegex.exec(p.inner)) !== null) {
      if (token[0].startsWith('<a:br')) {
        buf += '\n';
      } else if (token[1] !== undefined) {
        buf += decodeXmlEntities(token[1]);
      }
    }

    const normalized = buf
      .split('\n')
      .map((part) => part.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ')
      .trim();

    if (normalized) {
      lines.push({
        text: normalized,
        level,
        isBullet: hasExplicitBullet,
      });
    }
  }

  return lines;
};

const extractTables = (xml: string): PptxTable[] => {
  const tables: PptxTable[] = [];
  const tblElements = findTopLevelElements(xml, 'a:tbl');

  for (const tbl of tblElements) {
    const rows: string[][] = [];
    const trElements = findTopLevelElements(tbl.inner, 'a:tr');
    for (const tr of trElements) {
      const cells: string[] = [];
      const tcElements = findTopLevelElements(tr.inner, 'a:tc');
      for (const tc of tcElements) {
        const cellLines = extractParagraphs(tc.inner);
        const cellText = cellLines.map((l) => l.text).join(' / ').trim();
        cells.push(cellText);
      }
      if (cells.some((c) => c.length > 0)) {
        rows.push(cells);
      }
    }
    if (rows.length > 0) {
      tables.push({ rows });
    }
  }

  return tables;
};

interface PositionedBlock {
  kind: 'shape' | 'table';
  x: number;
  y: number;
  phType?: string;
  lines?: PptxTextLine[];
  table?: PptxTable;
}

const getFirstOffset = (xml: string): { x: number; y: number } => {
  const offMatch = xml.match(/<a:off\s+([^>]+)\/?>(?:<\/a:off>)?/);
  if (!offMatch) return { x: 0, y: 0 };
  const x = parseInt(getAttr(offMatch[1], 'x') || '0', 10) || 0;
  const y = parseInt(getAttr(offMatch[1], 'y') || '0', 10) || 0;
  return { x, y };
};

const collectBlocksFromSpTree = (
  spTreeInner: string,
  offsetX: number = 0,
  offsetY: number = 0
): PositionedBlock[] => {
  const blocks: PositionedBlock[] = [];

  // Direct shapes <p:sp>
  const shapes = findTopLevelElements(spTreeInner, 'p:sp');
  for (const sp of shapes) {
    const nvPr = findTopLevelElements(sp.inner, 'p:nvPr')[0];
    const ph = nvPr ? findTopLevelElements(nvPr.inner, 'p:ph')[0] : undefined;
    const phType = ph ? getAttr(ph.attrs, 'type')?.toLowerCase() : undefined;

    const spPr = findTopLevelElements(sp.inner, 'p:spPr')[0];
    const off = spPr ? getFirstOffset(spPr.inner) : { x: 0, y: 0 };

    const txBody = findTopLevelElements(sp.inner, 'p:txBody')[0];
    if (!txBody) continue;
    const lines = extractParagraphs(txBody.inner);
    if (lines.length === 0) continue;

    blocks.push({
      kind: 'shape',
      x: offsetX + off.x,
      y: offsetY + off.y,
      phType,
      lines,
    });
  }

  // Direct graphic frames <p:graphicFrame> (tables, charts, etc.)
  const graphicFrames = findTopLevelElements(spTreeInner, 'p:graphicFrame');
  for (const gf of graphicFrames) {
    const xfrm = findTopLevelElements(gf.inner, 'p:xfrm')[0];
    const off = xfrm ? getFirstOffset(xfrm.inner) : { x: 0, y: 0 };
    const tables = extractTables(gf.inner);
    for (const table of tables) {
      blocks.push({
        kind: 'table',
        x: offsetX + off.x,
        y: offsetY + off.y,
        table,
      });
    }
  }

  // Grouped shapes <p:grpSp>
  const groups = findTopLevelElements(spTreeInner, 'p:grpSp');
  for (const grp of groups) {
    const grpSpPr = findTopLevelElements(grp.inner, 'p:grpSpPr')[0];
    const off = grpSpPr ? getFirstOffset(grpSpPr.inner) : { x: 0, y: 0 };
    blocks.push(...collectBlocksFromSpTree(grp.inner, offsetX + off.x, offsetY + off.y));
  }

  return blocks;
};

const resolveZipPath = (baseDir: string, target: string): string => {
  const cleanTarget = target.replace(/^\/+/, '');
  if (target.startsWith('/')) return cleanTarget;

  const baseParts = baseDir ? baseDir.split('/').filter(Boolean) : [];
  const targetParts = cleanTarget.split('/').filter(Boolean);
  const stack = [...baseParts];

  for (const part of targetParts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join('/');
};

const parseRels = (relsXml: string): Array<{ id: string; type: string; target: string }> => {
  const rels: Array<{ id: string; type: string; target: string }> = [];
  const elements = findTopLevelElements(relsXml, 'Relationship');
  for (const el of elements) {
    const id = getAttr(el.attrs, 'Id') || '';
    const type = getAttr(el.attrs, 'Type') || '';
    const target = getAttr(el.attrs, 'Target') || '';
    if (id && target) {
      rels.push({ id, type, target });
    }
  }
  return rels;
};

const extractNotesText = (notesXml: string): string => {
  const spTree = findTopLevelElements(notesXml, 'p:spTree')[0];
  if (!spTree) return '';
  const blocks = collectBlocksFromSpTree(spTree.inner);
  const noteLines: string[] = [];

  for (const block of blocks) {
    if (block.kind !== 'shape' || !block.lines) continue;
    if (block.phType === 'sldimg' || block.phType === 'sldnum' || block.phType === 'hdr' || block.phType === 'ftr') {
      continue;
    }
    for (const line of block.lines) {
      noteLines.push(line.text);
    }
  }

  return noteLines.join('\n').trim();
};

const extractAuxXmlTexts = (xml: string): string[] => {
  const texts: string[] = [];
  const regex = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>|<c:v(?:\s[^>]*)?>([\s\S]*?)<\/c:v>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(xml)) !== null) {
    const raw = m[1] ?? m[2] ?? '';
    const decoded = decodeXmlEntities(raw).replace(/\s+/g, ' ').trim();
    if (decoded && !texts.includes(decoded)) {
      texts.push(decoded);
    }
  }
  return texts;
};

const formatTableMarkdown = (table: PptxTable): string => {
  if (table.rows.length === 0) return '';
  const colCount = Math.max(...table.rows.map((r) => r.length));
  if (colCount === 0) return '';

  const normalizeRow = (row: string[]) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push('');
    return padded.map((cell) => cell.replace(/\|/g, '\\|'));
  };

  const header = normalizeRow(table.rows[0]);
  const separator = Array.from({ length: colCount }, () => '---');
  const bodyRows = table.rows.slice(1).map(normalizeRow);

  const lines = [
    `| ${header.join(' | ')} |`,
    `| ${separator.join(' | ')} |`,
    ...bodyRows.map((r) => `| ${r.join(' | ')} |`),
  ];

  return lines.join('\n');
};

export const formatPptxToText = (
  slides: PptxSlide[],
  format: 'markdown' | 'text' = 'markdown',
  ignoreHeadersFooters: boolean = true
): string => {
  if (slides.length === 0) return '';

  return slides
    .map((slide) => {
      const sections: string[] = [];
      const headingText = slide.title
        ? `Slide ${slide.slideNumber}: ${slide.title}`
        : `Slide ${slide.slideNumber}`;

      sections.push(format === 'markdown' ? `## ${headingText}` : headingText);

      if (slide.subtitle) {
        sections.push(format === 'markdown' ? `### ${slide.subtitle}` : slide.subtitle);
      }

      if (slide.bodyLines.length > 0) {
        const bodyBlock = slide.bodyLines
          .map((line) => {
            const indent = '  '.repeat(Math.min(4, line.level));
            if (line.isBullet || line.level > 0) {
              return `${indent}- ${line.text}`;
            }
            return line.text;
          })
          .join('\n');
        sections.push(bodyBlock);
      }

      for (const table of slide.tables) {
        if (format === 'markdown') {
          const md = formatTableMarkdown(table);
          if (md) sections.push(md);
        } else {
          const plainTbl = table.rows.map((r) => r.join(' | ')).join('\n');
          if (plainTbl) sections.push(plainTbl);
        }
      }

      if (slide.notes) {
        sections.push(
          format === 'markdown'
            ? `> **Notes:** ${slide.notes.replace(/\n+/g, ' ')}`
            : `Notes: ${slide.notes}`
        );
      }

      if (!ignoreHeadersFooters && slide.headersFooters.length > 0) {
        sections.push(slide.headersFooters.join(' · '));
      }

      return sections.join('\n\n');
    })
    .join('\n\n---\n\n');
};

export async function parsePptxArrayBuffer(
  data: ArrayBuffer | Uint8Array,
  options: { ignoreHeadersFooters?: boolean } = {}
): Promise<ParsedPptx> {
  const ignoreHeadersFooters = options.ignoreHeadersFooters ?? true;
  const zip = await JSZip.loadAsync(data);

  // Determine ordered list of slide paths
  let slidePaths: string[] = [];
  const presFile = zip.file('ppt/presentation.xml');
  const presRelsFile = zip.file('ppt/_rels/presentation.xml.rels');

  if (presFile && presRelsFile) {
    const [presXml, presRelsXml] = await Promise.all([
      presFile.async('string'),
      presRelsFile.async('string'),
    ]);
    const rels = parseRels(presRelsXml);
    const relMap = new Map(rels.map((r) => [r.id, r]));

    const sldIdLst = findTopLevelElements(presXml, 'p:sldIdLst')[0];
    if (sldIdLst) {
      const sldIds = findTopLevelElements(sldIdLst.inner, 'p:sldId');
      for (const sldId of sldIds) {
        const rId = getAttr(sldId.attrs, 'r:id') || getAttr(sldId.attrs, 'id');
        if (!rId) continue;
        const rel = relMap.get(rId);
        if (rel) {
          const resolved = resolveZipPath('ppt', rel.target);
          if (zip.file(resolved)) {
            slidePaths.push(resolved);
          }
        }
      }
    }
  }

  if (slidePaths.length === 0) {
    slidePaths = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
        return numA - numB;
      });
  }

  const slides: PptxSlide[] = [];

  for (let idx = 0; idx < slidePaths.length; idx++) {
    const slidePath = slidePaths[idx];
    const slideFile = zip.file(slidePath);
    if (!slideFile) continue;

    const slideXml = await slideFile.async('string');
    const slideFileName = slidePath.split('/').pop() || '';
    const slideRelsPath = `ppt/slides/_rels/${slideFileName}.rels`;
    const slideRelsFile = zip.file(slideRelsPath);

    let notes = '';
    const extraDiagramTexts: string[] = [];

    if (slideRelsFile) {
      const relsXml = await slideRelsFile.async('string');
      const rels = parseRels(relsXml);

      for (const rel of rels) {
        const targetPath = resolveZipPath('ppt/slides', rel.target);
        if (rel.type.includes('notesSlide')) {
          const notesFile = zip.file(targetPath);
          if (notesFile) {
            const notesXml = await notesFile.async('string');
            const extractedNotes = extractNotesText(notesXml);
            if (extractedNotes) {
              notes = notes ? `${notes}\n${extractedNotes}` : extractedNotes;
            }
          }
        } else if (rel.type.includes('diagramData') || rel.type.includes('chart')) {
          const auxFile = zip.file(targetPath);
          if (auxFile) {
            const auxXml = await auxFile.async('string');
            extraDiagramTexts.push(...extractAuxXmlTexts(auxXml));
          }
        }
      }
    }

    const spTree = findTopLevelElements(slideXml, 'p:spTree')[0];
    const rawBlocks = spTree ? collectBlocksFromSpTree(spTree.inner) : [];

    // Separate headers/footers/slide numbers vs titles vs content
    let title = '';
    let subtitle = '';
    const headersFooters: string[] = [];
    const contentBlocks: PositionedBlock[] = [];

    for (const block of rawBlocks) {
      if (block.kind === 'shape') {
        const ph = block.phType;
        if (ph === 'sldnum' || ph === 'ftr' || ph === 'hdr' || ph === 'dt') {
          if (block.lines) {
            headersFooters.push(...block.lines.map((l) => l.text));
          }
          continue;
        }
        if ((ph === 'ctrtitle' || ph === 'title') && !title && block.lines?.length) {
          title = block.lines.map((l) => l.text).join(' ').trim();
          continue;
        }
        if (ph === 'subtitle' && !subtitle && block.lines?.length) {
          subtitle = block.lines.map((l) => l.text).join(' ').trim();
          continue;
        }
      }
      contentBlocks.push(block);
    }

    // Sort remaining content blocks top-to-bottom (with small row tolerance), then left-to-right
    const ROW_TOLERANCE = 180000; // ~0.2 inches in EMUs
    contentBlocks.sort((a, b) => {
      if (Math.abs(a.y - b.y) > ROW_TOLERANCE) {
        return a.y - b.y;
      }
      return a.x - b.x;
    });

    const bodyLines: PptxTextLine[] = [];
    const tables: PptxTable[] = [];

    for (const block of contentBlocks) {
      if (block.kind === 'shape' && block.lines) {
        bodyLines.push(...block.lines);
      } else if (block.kind === 'table' && block.table) {
        tables.push(block.table);
      }
    }

    // Add chart/SmartArt text if not already captured in shapes
    if (extraDiagramTexts.length > 0) {
      const existingJoined = [
        title,
        subtitle,
        ...bodyLines.map((l) => l.text),
      ]
        .join('\n')
        .toLowerCase();

      for (const aux of extraDiagramTexts) {
        if (!existingJoined.includes(aux.toLowerCase())) {
          bodyLines.push({ text: aux, level: 0, isBullet: true });
        }
      }
    }

    // If no explicit title placeholder was found, promote first short non-bullet line only if it looks like a heading
    if (!title && bodyLines.length > 1 && !bodyLines[0].isBullet && bodyLines[0].text.length <= 100) {
      title = bodyLines[0].text;
      bodyLines.shift();
    }

    slides.push({
      slideNumber: idx + 1,
      title,
      subtitle: subtitle || undefined,
      bodyLines,
      tables,
      notes,
      headersFooters,
    });
  }

  return {
    slides,
    formattedMarkdown: formatPptxToText(slides, 'markdown', ignoreHeadersFooters),
    formattedPlainText: formatPptxToText(slides, 'text', ignoreHeadersFooters),
  };
}
