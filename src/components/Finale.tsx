import React from 'react';
import { FINALE } from '../content';

/** The last page: a sunrise from the gallery with the closing wish. */
export const Finale: React.FC = () => (
  <section className="finale" aria-label="Sunrise and closing wish">
    <img className="finale__img" src={FINALE.image} alt={FINALE.alt} draggable={false} />
    <div className="finale__veil" />
    <blockquote className="finale__quote">
      {FINALE.lines.map((l, i) => (
        <p key={l} className="finale__line" style={{ animationDelay: `${0.5 + i * 1.8}s` }}>
          {l}
        </p>
      ))}
    </blockquote>
  </section>
);
