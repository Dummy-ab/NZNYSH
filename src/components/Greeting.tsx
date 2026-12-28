import React from 'react';
import { GREETING } from '../content';

/** The first page: a New Year greeting. */
export const Greeting: React.FC<{ onBegin: () => void }> = ({ onBegin }) => (
  <section className="greeting" aria-label="New Year greeting">
    <p className="greeting__title">{GREETING.title}</p>
    <h1 className="greeting__year">{GREETING.year}</h1>
    {GREETING.lines.map((l) => (
      <p key={l} className="greeting__line">
        {l}
      </p>
    ))}
    <button type="button" className="greeting__begin" onClick={onBegin}>
      {GREETING.button}
    </button>
  </section>
);
