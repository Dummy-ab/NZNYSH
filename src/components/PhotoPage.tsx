import React, { memo, useCallback, useEffect, useState } from 'react';
import type { Page } from '../content';

interface Props {
  page: Page;
  number: number;
  total: number;
  /** Tells the app a photo is open large, so the 15-second timer waits. */
  onViewing: (viewing: boolean) => void;
}

/** One page: nine photos in a 3×3 grid, each with a caption. Tap a photo to see it large. */
export const PhotoPage: React.FC<Props> = memo(({ page, number, total, onViewing }) => {
  const [open, setOpen] = useState<number | null>(null);
  const n = page.photos.length;
  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + n) % n)), [n]);

  useEffect(() => {
    onViewing(open !== null);
  }, [open, onViewing]);
  useEffect(() => () => onViewing(false), [onViewing]);

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      else if (e.key === 'ArrowRight') { e.stopPropagation(); move(1); }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); move(-1); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, move]);

  const current = open === null ? null : page.photos[open];

  return (
    <section className="page" aria-label={`Photo page ${number} of ${total}: ${page.title}`}>
      <header className="page__head">
        <h2 className="page__title">{page.title}</h2>
        <span className="page__count">
          {number} / {total}
        </span>
      </header>
      <ul className="grid">
        {page.photos.map((ph, i) => (
          <li key={ph.src} className="grid__item" style={{ animationDelay: `${i * 90}ms` }}>
            <button type="button" className="cell" onClick={() => setOpen(i)} aria-label={`Open photo: ${ph.caption}`}>
              <img className="cell__bg" src={ph.src} alt="" aria-hidden="true" loading="lazy" draggable={false} />
              <img className="cell__img" src={ph.src} alt={ph.caption} loading="lazy" draggable={false} />
              <span className="cell__cap">{ph.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <figure className="lightbox__fig" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={current.caption} />
            <figcaption>{current.caption}</figcaption>
          </figure>
          <button type="button" className="lightbox__btn lightbox__prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); move(-1); }}>‹</button>
          <button type="button" className="lightbox__btn lightbox__next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); move(1); }}>›</button>
          <button type="button" className="lightbox__btn lightbox__close" aria-label="Close" onClick={() => setOpen(null)}>×</button>
        </div>
      )}
    </section>
  );
});
PhotoPage.displayName = 'PhotoPage';
