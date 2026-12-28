import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { prefersReducedMotion, useFireworks } from '../lib/useFireworks';

export interface FxHandle {
  /** A full firework with sound, e.g. when the page background is tapped. */
  burst: (x: number, y: number) => void;
}

/**
 * A full-screen, click-through canvas. All the time it fires crackers up the left and right edges of the screen:
 * fountains of sparks, with an occasional quiet firework beside them.
 */
export const SideCrackers: React.FC<{ ref?: React.Ref<FxHandle> }> = ({ ref }) => {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fw = useFireworks(host, canvas);

  useImperativeHandle(ref, () => ({ burst: (x, y) => fw.current?.burst(x, y) }), [fw]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    let k = 0;
    const tick = () => {
      const h = host.current;
      const f = fw.current;
      if (!h || !f || document.hidden) return;
      const left = k % 2 === 0;
      const w = h.clientWidth;
      const ht = h.clientHeight;
      const x = w * (left ? 0.035 : 0.965);
      f.fountain(x, ht * 0.93, left ? 1 : -1);
      if (k % 3 === 2) f.burst(w * (left ? 0.08 : 0.92), ht * (0.22 + Math.random() * 0.3), { quiet: true, scale: 0.7 });
      k += 1;
    };
    const first = window.setTimeout(tick, 500);
    const id = window.setInterval(tick, reduced ? 3200 : 1500);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [fw]);

  return (
    <div ref={host} className="fx" aria-hidden="true">
      <canvas ref={canvas} className="fx__canvas" />
    </div>
  );
};
