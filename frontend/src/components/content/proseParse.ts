/**
 * Parser for the small markup dialect used by articles. See Prose.tsx.
 */

export type ProseBlock =
  | { kind: 'h2'; text: string; id: string }
  | { kind: 'h3'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'note'; text: string }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'ad' };

export function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function parseProse(src: string): ProseBlock[] {
  const blocks: ProseBlock[] = [];
  const chunks = src.trim().split(/\n\s*\n/);
  for (const raw of chunks) {
    const chunk = raw.trim();
    if (!chunk) continue;
    const lines = chunk.split('\n').map((l) => l.trim());
    if (chunk === '::ad::') blocks.push({ kind: 'ad' });
    else if (chunk.startsWith('### ')) blocks.push({ kind: 'h3', text: chunk.slice(4) });
    else if (chunk.startsWith('## ')) blocks.push({ kind: 'h2', text: chunk.slice(3), id: slugify(chunk.slice(3)) });
    else if (lines.every((l) => l.startsWith('- '))) blocks.push({ kind: 'ul', items: lines.map((l) => l.slice(2)) });
    else if (lines.every((l) => /^\d+\.\s/.test(l))) blocks.push({ kind: 'ol', items: lines.map((l) => l.replace(/^\d+\.\s/, '')) });
    else if (lines.every((l) => l.startsWith('>'))) blocks.push({ kind: 'note', text: lines.map((l) => l.replace(/^>\s?/, '')).join(' ') });
    else if (lines.every((l) => l.startsWith('|'))) {
      blocks.push({
        kind: 'table',
        rows: lines.map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())),
      });
    } else blocks.push({ kind: 'p', text: lines.join(' ') });
  }
  return blocks;
}
