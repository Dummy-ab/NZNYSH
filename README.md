# Aotearoa — memories

A New Year photo journey made only from your own photos.

1. **Greeting** — "Happy New Year 2027", then *Begin*.
2. **Five photo pages** — nine photos per page, each with a caption. A page changes by itself after 15 seconds (⏸ pauses it; opening a photo large also holds the timer).
3. **Finale** — a sunrise from your own photos, full screen, with the closing wish.

Crackers go off up the left and right sides of every page. Tap the empty background for a firework (🔊 mutes the sounds).
Move between pages any time with ‹ ›, the dots, the arrow keys, or a swipe — also after the end.

## Changing things
Everything lives in `src/content.ts`: the greeting words, `PAGE_SECONDS`, each page's title, every photo and its caption, and the closing wish.
Photos are in `public/memories/` (cropped from the originals in `gallery/`, which is git-ignored). Everything in `public/memories/` is served publicly, so it includes friends' faces — only publish the site if everyone in the photos is happy with that.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm test         # vitest
npm run build    # production build in dist/
```
