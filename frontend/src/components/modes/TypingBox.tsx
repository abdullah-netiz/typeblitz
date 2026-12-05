import { useLayoutEffect, useRef, useState } from 'react';
import type { useTypingEngine } from './typingEngine';

type Engine = ReturnType<typeof useTypingEngine>;

export function TypingBox({ words, engine, dim = false }: { words: string[]; engine: Engine; dim?: boolean }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const el = inner.querySelector<HTMLElement>(`[data-w="${engine.index}"]`);
    if (!el) return;
    const line = el.offsetHeight || 1;
    setShift(Math.max(0, el.offsetTop - line));
  }, [engine.index, words]);

  return (
    <div className={`tbx ${dim ? 'tbx-dim' : ''}`} aria-label="Typing passage">
      <div className="tbx-inner" ref={innerRef} style={{ transform: `translateY(-${shift}px)` }}>
        {words.map((w, wi) => {
          const typed = wi < engine.index ? engine.history[wi] : wi === engine.index ? engine.current : undefined;
          const isCur = wi === engine.index && !engine.result;
          const len = Math.max(w.length, typed?.length ?? 0);
          const wrongWord = wi < engine.index && typed !== w;
          return (
            <span key={wi} data-w={wi} className={`tbx-word ${wrongWord ? 'tbx-wrong' : ''}`}>
              {Array.from({ length: len }).map((_, ci) => {
                const ch = w[ci];
                const t = typed?.[ci];
                let cls = 'tbx-l';
                if (ch === undefined) cls += ' tbx-extra';
                else if (t !== undefined) cls += t === ch ? ' tbx-ok' : ' tbx-bad';
                const caretHere = isCur && ci === (typed?.length ?? 0);
                return (
                  <span key={ci} className={cls}>
                    {caretHere && <span className="tbx-caret" />}
                    {ch ?? t}
                  </span>
                );
              })}
              {isCur && (typed?.length ?? 0) >= len && <span className="tbx-caret tbx-caret-end" />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
