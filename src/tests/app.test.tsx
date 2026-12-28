import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { act } from 'react';
import { App } from '../App';
import { FINALE, PAGES, PAGE_SECONDS, STEPS } from '../content';

const next = () => screen.getByRole('button', { name: 'Next page' });
const prev = () => screen.getByRole('button', { name: 'Previous page' });

describe('content', () => {
  it('has pages of nine photos, a sunrise, and every file exists', () => {
    for (const page of PAGES) expect(page.photos).toHaveLength(9);
    const onDisk = Object.keys(import.meta.glob('../../public/memories/*.jpg')).map((p) => p.split('/').pop());
    for (const src of [...PAGES.flatMap((p) => p.photos.map((ph) => ph.src)), FINALE.image]) expect(onDisk, src).toContain(src.split('/').pop());
    expect(STEPS).toHaveLength(PAGES.length + 2);
  });

  it('never repeats a photo and every photo has a caption', () => {
    const all = PAGES.flatMap((p) => p.photos);
    expect(new Set(all.map((p) => p.src)).size).toBe(all.length);
    for (const p of all) expect(p.caption.trim().length).toBeGreaterThan(3);
    expect(all.map((p) => p.src)).not.toContain(FINALE.image);
  });
});

describe('the journey', () => {
  it('opens on the New Year greeting and Begin goes to page 1', () => {
    render(<App />);
    expect(screen.getByRole('region', { name: /new year greeting/i })).toBeInTheDocument();
    expect(screen.getByText('2027')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    expect(screen.getByRole('region', { name: /photo page 1 of/i })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /photo page 1/i })).getAllByRole('button')).toHaveLength(9);
  });

  it('can walk forward to the sunrise and then back and forth', () => {
    render(<App />);
    for (let n = 0; n < PAGES.length + 1; n += 1) fireEvent.click(next());
    const finale = screen.getByRole('region', { name: /sunrise and closing wish/i });
    expect(within(finale).getByAltText(FINALE.alt)).toBeInTheDocument();
    expect(finale).toHaveTextContent(/2027 is going to be a great year/);
    expect(next()).toBeDisabled();
    fireEvent.click(prev());
    expect(screen.getByRole('region', { name: new RegExp(`photo page ${PAGES.length} of`, 'i') })).toBeInTheDocument();
    fireEvent.click(next());
    expect(screen.getByRole('region', { name: /sunrise/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByRole('region', { name: /photo page/i })).toBeInTheDocument();
  });

  it('moves to the next page by itself after the page time, and pausing stops it', () => {
    vi.useFakeTimers();
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: /begin/i }));
      act(() => { vi.advanceTimersByTime(PAGE_SECONDS * 1000 + 500); });
      expect(screen.getByRole('region', { name: /photo page 2 of/i })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /pause automatic pages/i }));
      act(() => { vi.advanceTimersByTime(PAGE_SECONDS * 2000); });
      expect(screen.getByRole('region', { name: /photo page 2 of/i })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens a photo large with its caption, and holds the timer while it is open', () => {
    vi.useFakeTimers();
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: /begin/i }));
      fireEvent.click(within(screen.getByRole('region', { name: /photo page 1/i })).getAllByRole('button')[0]);
      const dlg = screen.getByRole('dialog', { name: /photo viewer/i });
      expect(within(dlg).getByText(PAGES[0].photos[0].caption)).toBeInTheDocument();
      act(() => { vi.advanceTimersByTime(PAGE_SECONDS * 3000); });
      expect(screen.getByRole('region', { name: /photo page 1 of/i })).toBeInTheDocument();
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
