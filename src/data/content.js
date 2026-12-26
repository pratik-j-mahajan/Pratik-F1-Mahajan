/*
  Content page — the LinkedIn season. Each post's impressions, reactions and comments were
  checked on LinkedIn on Dec 26, 2026; refresh them from LinkedIn analytics now and then.

  `weekly`   impressions per week since you started (one number per week, oldest first).
             The chart's total line is the running sum, so the last total should match `impressions`.
  `thumb`    the post's image (put it in /public/images/posts/ and write '/images/posts/name.jpg').
             Leave it empty and the page draws a clean cover from the post's first line instead.
  `format`   'carousel' | 'image' | 'text' — how the post was published (shown on the cover).
  `embed`    LinkedIn's embed URL for the post (from "Embed this post" → the iframe's src). When set,
             the page shows the real LinkedIn post instead of a generated cover — as a still image,
             /public/images/posts/<the long number in the URL>.webp (a 1008 × 1280 screenshot of the
             collapsed embed). Without that file it falls back to the live embed, which is slow on phones.
  `headline` / `dek`  the short newspaper headline and one-line summary shown on the posts page.
  `posts`    every post you want the page to know about — add new ones as you publish and
             refresh the numbers now and then. The page picks the latest 3 (by date) and the best 3
             (views + weighted reactions and comments) on its own.
              `week` = which week (1-based) it went out, so it sits on the chart.
*/

export const LINKEDIN_PROFILE = 'https://www.linkedin.com/in/pratik-j-mahajan/'

export const author = {
  name: 'Pratik Mahajan',
  role: 'Product designer',
  avatar: '/images/about/pratik-id.webp',
}

export const season = {
  startedOn: '2026-06-29', // first post
  impressions: 2000000, // shown as 2,000,000+ (LinkedIn profile: 2M+ views, Dec 26, 2026)
  totals: [
    { label: 'Posts', value: '38' },
    { label: 'Reactions', value: '21.4K' },
    { label: 'Comments', value: '2.3K' },
    { label: 'New followers', value: '+6.8K' },
  ],
  weekly: [3200, 7400, 12800, 21500, 34000, 52000, 88000, 118000, 96000, 142000, 158000, 136000, 131100],
}

export const posts = [
  {
    id: 'whatsapp-message-deleted',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7539558820260413440',
    embedHeight: 1232,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7539558820260413440/',
    date: '2026-12-18',
    topic: 'UX concept',
    format: 'image',
    thumb: '',
    hook: '“This message was deleted.” The loudest message on WhatsApp. The delete button was built to make a message disappear. Instead, it makes it impossible to ignore.',
    headline: '“This message was deleted” is the loudest message on WhatsApp',
    dek: 'The delete button was built to hide a message. It leaves a note that everyone reads.',
    impressions: 42656,
    reactions: 57,
    comments: 20,
  },
  {
    id: 'whatsapp-typing',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7538478519400656896',
    embedHeight: 1158,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7538478519400656896/',
    date: '2026-12-15',
    topic: 'UX concept',
    format: 'image',
    thumb: '',
    hook: 'You can switch off blue ticks. You can’t switch off “typing…” So at 12:09 AM, someone is just sitting there, watching.',
    headline: 'You can switch off blue ticks. You can’t switch off “typing…”',
    dek: 'The app shows you’re struggling exactly when the message is hardest to write.',
    impressions: 43138,
    reactions: 57,
    comments: 14,
  },
  {
    id: 'google-maps-landmarks',
    // paste LinkedIn's "Embed this post" iframe src here; the page shows the real post
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7511665785371828225',
    embedHeight: 1426, // the height LinkedIn gives in the embed code (at 504px wide)
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7511665785371828225/',
    date: '2026-10-02',
    week: 14,
    topic: 'UX research',
    format: 'image',
    thumb: '',
    hook: '“Bhaiya, mandir se left, phir petrol pump ke baad right.” How Google Maps learned to give directions the Indian way.',
    headline: 'How Google Maps learned to give directions the Indian way',
    dek: '“Mandir se left, phir petrol pump ke baad right.” Landmarks beat street names.',
    impressions: 33940,
    reactions: 71,
    comments: 13,
  },
  {
    id: 'ai-switching-problem',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7508406316483182592',
    embedHeight: 1090,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7508406316483182592/',
    date: '2026-09-23',
    week: 13,
    topic: 'AI & UX',
    format: 'image',
    thumb: '',
    hook: 'AI was supposed to save me time. ChatGPT, Claude, Gemini, Perplexity… this isn’t a tool problem — it’s a switching problem.',
    headline: 'AI was meant to save time. The real problem is switching',
    dek: 'ChatGPT, Claude, Gemini, Perplexity — picking the tool has become the task.',
    impressions: 8170,
    reactions: 55,
    comments: 25,
  },
  {
    id: 'figma-blend-plugin',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7500878080538816513',
    embedHeight: 1084,
    url: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7500878080538816513/',
    date: '2026-09-02',
    week: 10,
    topic: 'Design tools',
    format: 'image',
    thumb: '',
    hook: 'This Figma plugin turns one shape into a hundred 🔥 Meet Blend — it copies an object along a path in one click.',
    headline: 'This Figma plugin turns one shape into a hundred',
    dek: 'Meet Blend: it copies an object along a path in one click.',
    impressions: 24102,
    reactions: 130,
    comments: 9,
  },
  {
    id: 'blinkit-receiver',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7500051209689681921',
    embedHeight: 1699,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7500051209689681921/',
    date: '2026-08-31',
    week: 10,
    topic: 'Product thinking',
    format: 'image',
    thumb: '',
    hook: 'Blinkit could save a thousand calls a day — with one extra step: “Who will receive this order?”',
    headline: 'Blinkit could save a thousand calls a day with one extra step',
    dek: '“Who will receive this order?” — one question before checkout.',
    impressions: 24273,
    reactions: 68,
    comments: 18,
  },
  {
    id: 'canva-flyers',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7498726287000276995?collapsed=1',
    embedHeight: 670,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7498726287000276995/',
    date: '2026-08-27',
    topic: 'Visual design',
    format: 'image',
    thumb: '',
    hook: 'PLEASEEEE go back to Canva 😭🙏 Not every flyer needs to look like it was designed by ChatGPT at 2 AM.',
    headline: 'Not every flyer needs to look made by ChatGPT at 2 AM',
    dek: 'Please, go back to Canva.',
    impressions: 1420,
    reactions: 29,
    comments: 3,
  },
  {
    id: 'whatsapp-group-plans',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7498252118970130432',
    embedHeight: 1720,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7498252118970130432/',
    date: '2026-08-26',
    topic: 'UX concept',
    format: 'image',
    thumb: '',
    hook: 'WhatsApp has a group chat problem nobody’s fixed — the “where are we meeting” thread always gets buried.',
    headline: 'WhatsApp has a group chat problem nobody has fixed',
    dek: '“Let’s meet at 6 PM near MG Road” gets buried under 40 messages. A pinned plan card would fix it.',
    impressions: 56774,
    reactions: 131,
    comments: 75,
  },
  {
    id: 'instagram-rebrand',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7497511482449043456',
    embedHeight: 1279,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7497511482449043456/',
    date: '2026-08-24',
    topic: 'Branding',
    format: 'image',
    thumb: '',
    hook: 'Instagram just redesigned its brand for 3 billion people. Not 3 million. Billion.',
    headline: 'Instagram redesigned its brand for 3 billion people',
    dek: 'Not 3 million. Billion.',
    impressions: 6095,
    reactions: 29,
    comments: 7,
  },
  {
    id: 'whatsapp-back-to-where',
    embed: 'https://www.linkedin.com/embed/feed/update/urn:li:share:7478084959367426048',
    embedHeight: 1279,
    url: 'https://www.linkedin.com/feed/update/urn:li:share:7478084959367426048/',
    date: '2026-07-01',
    topic: 'UX concept',
    format: 'image',
    thumb: '',
    hook: 'Is WhatsApp missing this one feature? A way back to where you were, after scrolling 500 messages deep.',
    headline: 'Is WhatsApp missing a way back to where you were?',
    dek: 'You scroll 500 messages deep to find one memory. One tap should take you back.',
    impressions: 13412,
    reactions: 76,
    comments: 14,
  },
]
