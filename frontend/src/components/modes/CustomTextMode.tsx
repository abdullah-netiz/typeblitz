import { useMemo, useState } from 'react';
import { TypingBox } from './TypingBox';
import { useTypingEngine } from './typingEngine';

const KEY = 'typeblitz_custom_text';
const SAMPLE = 'Paste anything you need to type faster: a paragraph from your own writing, a list of product names, a code snippet, or vocabulary you are learning. TypeBlitz turns it into a timed run and scores it the same way as the main test.';

function prepare(text: string, opts: { lower: boolean; plain: boolean }) {
  let t = text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
  if (opts.plain) t = t.replace(/[^\p{L}\p{N}\s']/gu, ' ');
  if (opts.lower) t = t.toLowerCase();
  return t.split(/\s+/).filter(Boolean).slice(0, 400);
}

export default function CustomTextMode() {
  const [draft, setDraft] = useState(() => {
    if (typeof window === 'undefined') return SAMPLE;
    try { return localStorage.getItem(KEY) || SAMPLE; } catch { return SAMPLE; }
  });
  const [lower, setLower] = useState(false);
  const [plain, setPlain] = useState(false);
  const [running, setRunning] = useState<string[] | null>(null);

  const preview = useMemo(() => prepare(draft, { lower, plain }), [draft, lower, plain]);
  const engine = useTypingEngine(running ?? [], { active: Boolean(running) });

  const start = () => {
    if (preview.length < 3) return;
    try { localStorage.setItem(KEY, draft.slice(0, 5000)); } catch { /* ignore */ }
    setRunning(preview);
  };

  if (running) {
    return (
      <div className="mode-tool custom">
        <div className="race-topline">
          <span className="race-kind">Your text · {running.length} words</span>
          <span className="race-state">{engine.result ? 'Done' : engine.startedAt ? `${engine.liveWpm} WPM` : 'Start typing'}</span>
          <button className="race-link-btn" onClick={() => setRunning(null)}>edit text</button>
        </div>
        <TypingBox words={running} engine={engine} />
        {engine.result && (
          <>
            <div className="race-result">
              <div><span>{engine.result.wpm}</span><small>WPM</small></div>
              <div><span>{engine.result.rawWpm}</span><small>raw</small></div>
              <div><span>{engine.result.accuracy}%</span><small>accuracy</small></div>
              <div><span>{(engine.result.timeMs / 1000).toFixed(1)}s</span><small>time</small></div>
            </div>
            <p className="race-hint"><button className="race-link-btn" onClick={engine.reset}>Type it again</button></p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mode-tool custom">
      <label className="custom-label" htmlFor="custom-text">Your text</label>
      <textarea
        id="custom-text"
        className="custom-area"
        value={draft}
        maxLength={5000}
        onChange={(e) => setDraft(e.target.value)}
        spellCheck={false}
      />
      <div className="custom-controls">
        <label><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> lowercase everything</label>
        <label><input type="checkbox" checked={plain} onChange={(e) => setPlain(e.target.checked)} /> remove punctuation</label>
        <span className="custom-count">{preview.length} words{preview.length >= 400 ? ' (first 400 used)' : ''}</span>
        <button className="race-start" onClick={start} disabled={preview.length < 3}>Start typing</button>
      </div>
      <p className="race-hint">Your text stays in this browser. Nothing is uploaded.</p>
    </div>
  );
}
