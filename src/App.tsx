import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AutoAdvance } from './components/AutoAdvance';
import { Finale } from './components/Finale';
import { Greeting } from './components/Greeting';
import { PhotoPage } from './components/PhotoPage';
import { SideCrackers, type FxHandle } from './components/SideCrackers';
import { PAGE_SECONDS, PAGES, STEPS } from './content';
import { audio } from './lib/audio';
import { prefersReducedMotion } from './lib/useFireworks';

export const App: React.FC = () => {
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(() => prefersReducedMotion());
  const [viewing, setViewing] = useState(false);
  const fx = useRef<FxHandle>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const last = STEPS.length - 1;
  const step = STEPS[i];

  const go = useCallback((d: number) => setI((n) => Math.max(0, Math.min(last, n + d))), [last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // load the next page's photos ahead of time
  useEffect(() => {
    const nx = STEPS[i + 1];
    if (nx?.kind === 'page') PAGES[nx.index].photos.forEach((ph) => { new Image().src = ph.src; });
  }, [i]);

  const begin = () => {
    audio.resume();
    const w = window.innerWidth;
    const h = window.innerHeight;
    fx.current?.burst(w / 2, h * 0.38);
    go(1);
  };
  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    audio.setMuted(m);
  };
  const advance = useCallback(() => go(1), [go]);
  const onViewing = useCallback((v: boolean) => setViewing(v), []);

  return (
    <main
      className={`app app--${step.kind}`}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button, a, [role=dialog]') || e.button > 0) return;
        audio.resume();
        fx.current?.burst(e.clientX, e.clientY);
      }}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const s = touch.current;
        touch.current = null;
        if (s === null) return;
        const dx = e.changedTouches[0].clientX - s.x;
        const dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="view" key={i}>
        {step.kind === 'greeting' && <Greeting onBegin={begin} />}
        {step.kind === 'page' && <PhotoPage page={PAGES[step.index]} number={step.index + 1} total={PAGES.length} onViewing={onViewing} />}
        {step.kind === 'finale' && <Finale />}
      </div>

      <SideCrackers ref={fx} />

      {step.kind === 'page' && <AutoAdvance key={`timer-${i}`} seconds={PAGE_SECONDS} running={!paused && !viewing} onDone={advance} />}

      <div className="tools">
        {step.kind === 'page' && (
          <button type="button" className="tool" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? 'Resume automatic pages' : 'Pause automatic pages'}>
            {paused ? '▶' : '⏸'}
          </button>
        )}
        <button type="button" className="tool" onClick={toggleMute} aria-pressed={muted} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          {muted ? '🔇' : '🔊'}
        </button>
      </div>

      <nav className="nav" aria-label="Page navigation">
        <button type="button" className="nav__btn" onClick={() => go(-1)} disabled={i === 0} aria-label="Previous page">‹</button>
        <ol className="nav__dots">
          {STEPS.map((s, n) => (
            <li key={n}>
              <button
                type="button"
                className={`nav__dot${n === i ? ' is-on' : ''}${n < i ? ' is-past' : ''}`}
                aria-label={s.kind === 'greeting' ? 'Go to the greeting' : s.kind === 'finale' ? 'Go to the sunrise' : `Go to page ${s.index + 1}`}
                aria-current={n === i ? 'page' : undefined}
                onClick={() => setI(n)}
              />
            </li>
          ))}
        </ol>
        <button type="button" className="nav__btn" onClick={() => go(1)} disabled={i === last} aria-label="Next page">›</button>
      </nav>
    </main>
  );
};
