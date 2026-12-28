/** Everything shown in the app: the greeting, the photo pages (9 photos each), and the closing sunrise. */

export const GREETING = {
  title: 'Happy New Year',
  year: '2027',
  lines: ['Wishing you a year full of light, laughter and brand-new adventures.', 'First, a few memories to carry with you.'],
  button: 'Begin',
};

/** Seconds each page stays before moving to the next. */
export const PAGE_SECONDS = 15;

export interface Photo {
  src: string;
  caption: string;
}
export interface Page {
  title: string;
  photos: Photo[];
}

const p = (file: string, caption: string): Photo => ({ src: `/memories/${file}.jpg`, caption });

export const PAGES: Page[] = [
  {
    title: 'Where the journey began',
    photos: [
      p('s01', 'Auckland, where it all began'),
      p('s03', 'City lights after dark'),
      p('s07', 'Arms wide open to the night'),
      p('n05', 'Fairy lights and a quiet smile'),
      p('s11', 'Lake lights, still water'),
      p('n15', 'Ducks, a golden goose and lake lights'),
      p('n00', 'A garden in full bloom'),
      p('n19', 'A blue-sky morning on campus'),
      p('n21', 'Long shadows, long walks'),
    ],
  },
  {
    title: 'Skies worth stopping for',
    photos: [
      p('s08', 'Dusk along the path'),
      p('s09', 'The field turns to gold'),
      p('s10', 'Sunset on the open road'),
      p('s15', 'Chasing the last light'),
      p('n06', 'Orange skies at the end of the street'),
      p('n17', 'Sun over the sea'),
      p('n18', 'Sunshine on the sand'),
      p('n01', 'A sky full of stars'),
      p('s14', 'Where the lake meets the tree'),
    ],
  },
  {
    title: 'Wild, green and wonderful',
    photos: [
      p('s12', 'A calm bend in the river'),
      p('s13', 'Waves rolling to the shore'),
      p('n10', 'A quiet forest path'),
      p('n11', 'Green paddocks and grazing sheep'),
      p('n16', 'A waterfall in the bush'),
      p('n03', 'Arms wide open in the gorge'),
      p('g09', 'Pointing at the view'),
      p('g10', 'Sea breeze and a smile'),
      p('g11', 'A moment of peace in the sunlight'),
    ],
  },
  {
    title: 'Faces and laughter',
    photos: [
      p('g01', 'Four heads, one big laugh'),
      p('g02', 'Lying on the grass, no rush'),
      p('g03', 'Upside down and happy'),
      p('g04', 'Best friends, best selfies'),
      p('g05', 'Showing off the goodies'),
      p('n07', 'Hello from a good day'),
      p('n08', 'The dino and unicorn squad'),
      p('n04', 'Taking part in a little experiment'),
      p('g12', 'Night stroll, glowing temple'),
    ],
  },
  {
    title: 'Food, fun and rafting',
    photos: [
      p('g06', 'A table full of good food'),
      p('g07', 'Fries first, always'),
      p('g08', 'Fresh from the oven'),
      p('n12', 'Work mode, smile on'),
      p('g13', 'Into the rapids'),
      p('g14', 'Paddles up!'),
      p('g15', 'The rafting crew at full speed'),
      p('g16', 'Victory dance after the river'),
      p('g17', 'Soaked and screaming with joy'),
    ],
  },
];

/** The last page: a sunrise from your own photos, with the closing wish. */
export const FINALE = {
  image: '/memories/sunrise.jpg',
  alt: 'The sun rising over the sea',
  lines: [
    "Even if you can't be in New Zealand to watch the world's first sunrise of 2027,",
    'believe it: 2027 is going to be a great year, and all your dreams will come true.',
    "Many more New Years are waiting for you, to be celebrated in different parts of the world.",
  ],
};

export type Step = { kind: 'greeting' } | { kind: 'page'; index: number } | { kind: 'finale' };

export const STEPS: Step[] = [{ kind: 'greeting' }, ...PAGES.map((_, index): Step => ({ kind: 'page', index })), { kind: 'finale' }];
