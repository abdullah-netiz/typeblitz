import { Fragment, type ReactNode } from 'react';
import Link from './Link';
import { parseProse, type ProseBlock } from './proseParse';

/**
 * Renders the small markup dialect used by the articles in src/content:
 *   ## Heading            ### Subheading
 *   - list item           1. ordered item
 *   > note text           (rendered as a margin note)
 *   | a | b |             (table; first row is the header)
 *   ::ad::                (an in-article ad slot; handled by the caller)
 *   blank-line separated paragraphs
 * Inline: **bold**, *italic*, `code`, [label](/href)
 */

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

export function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
        if (part.startsWith('[')) {
          const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (m) {
            return m[2].startsWith('/') ? (
              <Link key={i} href={m[2]}>{m[1]}</Link>
            ) : (
              <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>
            );
          }
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

function renderBlock(b: ProseBlock, key: number, adSlot?: ReactNode): ReactNode {
  switch (b.kind) {
    case 'h2': return <h2 key={key} id={b.id}><Inline text={b.text} /></h2>;
    case 'h3': return <h3 key={key}><Inline text={b.text} /></h3>;
    case 'p': return <p key={key}><Inline text={b.text} /></p>;
    case 'ul': return <ul key={key}>{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ul>;
    case 'ol': return <ol key={key}>{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</ol>;
    case 'note': return <aside key={key} className="prose-note"><Inline text={b.text} /></aside>;
    case 'table':
      return (
        <div key={key} className="prose-table-wrap">
          <table>
            <thead><tr>{b.rows[0].map((c, i) => <th key={i}><Inline text={c} /></th>)}</tr></thead>
            <tbody>
              {b.rows.slice(1).map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci}><Inline text={c} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'ad': return adSlot ? <Fragment key={key}>{adSlot}</Fragment> : null;
  }
}

export default function Prose({ source, adSlot }: { source: string; adSlot?: ReactNode }) {
  const blocks = parseProse(source);
  return <div className="prose">{blocks.map((b, i) => renderBlock(b, i, adSlot))}</div>;
}
