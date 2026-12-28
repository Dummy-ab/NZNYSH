import { useEffect, useRef, type RefObject } from 'react';
import { Fireworks } from './fireworks';

export const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Creates a fireworks engine on `canvas`, sized to `host`, and cleans it up on unmount. */
export function useFireworks(host: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>) {
  const fw = useRef<Fireworks | null>(null);
  useEffect(() => {
    const c = canvas.current;
    const h = host.current;
    if (!c || !h) return;
    const engine = new Fireworks(c, prefersReducedMotion());
    fw.current = engine;
    const fit = () => engine.resize(h.clientWidth, h.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(h);
    return () => {
      ro.disconnect();
      engine.destroy();
      fw.current = null;
    };
  }, [host, canvas]);
  return fw;
}
