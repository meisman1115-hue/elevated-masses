// Monthly newsletter issues. Each issue has metadata + a `body` made of simple
// blocks that the NewsletterIssue page renders. To add a month, copy the first
// object, put it at the top of the array (newest first), and edit it.
//
// Block types:
//   'p'     paragraph — `text` string, or `parts` for mixed text/links/bold
//   'h2'    section heading
//   'ul'    bullet list — each item is a string, or { lead, text } / { lead, parts }
//   'note'  italic closing line (legal note, AI disclosure)
//
// Inline `parts` entries:
//   'plain text'
//   { text: 'Bold lead-in', bold: true }
//   { text: 'Link label', href: '/blog/some-post' }          // internal
//   { text: 'Source name', href: 'https://example.com/...' } // external
//
// Every issue page also shows: "Drafted with AI, reviewed by MrGrowUrOwn."

export const AI_DISCLOSURE = 'Drafted with AI, reviewed by MrGrowUrOwn.'

export const issues = [
  {
    slug: 'december-2026',
    issue: 'December 2026',
    title: 'Your December grow-room reality check: UV, bloom boosters and terpenes (plus a finishing oil)',
    date: 'Dec 29, 2026',
    author: 'MrGrowUrOwn',
    excerpt: "Five new science-backed reads, one kitchen win and zero myths. And there's that.",
    body: [
      { type: 'p', text: 'Hey friends,' },
      { type: 'p', text: 'MrGrowUrOwn here. December was a big month on ElevatedMasses.com. We busted a few grow-shop legends and made something tasty.' },
      { type: 'p', text: "The short version: a lot of popular advice doesn't hold up when scientists test it. That's good news for your wallet. I want everyone to win, so here are the highlights." },

      { type: 'h2', text: '🌱 Cultivation: save your money for photons' },
      { type: 'ul', items: [
        {
          lead: "UV bars probably won't boost your THC.",
          text: "Three peer-reviewed studies, including one from Dr. Bruce Bugbee's lab at Utah State, found no meaningful cannabinoid boost from UV in high-potency plants. High doses even cut yield. One study used a high-CBD cultivar, so applying it to THC plants is my extrapolation, but the THC studies point the same way.",
        },
        {
          lead: 'Bloom boosters are mostly hype.',
          text: "Dr. Bugbee's 2025 study raised phosphorus from 15 to 90 mg/L and got no extra yield or cannabinoids. Most base nutrients already give your plants enough.",
        },
        {
          lead: 'The why:',
          text: 'PAR light (the 400–700 nm light plants use to make food) drives flower. Photons per watt matter more than fancy spectrum tweaks. If you want to know for sure, run a side-by-side test: one plant with the booster, one without.',
        },
      ] },

      { type: 'h2', text: "🫙 Post-harvest: don't turn A+ buds into hay" },
      { type: 'ul', items: [
        {
          lead: 'Dry slow, about 6–7+ days, and control VPD instead of using heat.',
          text: 'VPD (vapor pressure deficit) is how "thirsty" the air is. Slow drying keeps more of your terpenes, the aroma compounds.',
        },
        {
          lead: 'Store buds whole, in airtight glass, cool and dark.',
          text: 'Skip plastic bags, and keep flower out of the deep freezer.',
        },
        {
          lead: 'Wet trim or dry trim?',
          text: 'Peer-reviewed studies on high-THC cannabis favor dry trimming for terpenes and lower mold risk. Hand-trim when you can, because machines knock off trichomes (the resin glands).',
        },
        {
          lead: 'Honest note:',
          text: 'jar "burping" schedules haven\'t been well studied yet. A small hygrometer in the jar beats guessing.',
        },
      ] },

      { type: 'h2', text: '🍋 Recipe: small-batch lemon-herb finishing oil' },
      { type: 'ul', items: [
        {
          lead: 'Decarb first.',
          text: 'In one study, unheated flower had about 8× less active THC. Decarbing (heating) turns THCA into THC.',
        },
        {
          lead: "Pick your oil for how long you'll keep it.",
          text: 'Olive oil tastes great for 2–3 weeks. MCT oil holds terpenes better over 1–3 months in the fridge.',
        },
        {
          lead: 'Dose by the teaspoon and wait 2 hours.',
          text: 'A high-fat meal can roughly double to nearly triple how much your body absorbs. Start low.',
        },
      ] },

      { type: 'h2', text: '🆕 New on ElevatedMasses.com This Month' },
      { type: 'ul', items: [
        { parts: [
          { text: 'Does UV Light Really Boost THC?', href: '/blog/uv-light-cannabis-thc-myth-science' },
          ', Dec 28',
        ] },
        { parts: [
          { text: 'Wet Trim vs. Dry Trim', href: '/blog/wet-trim-vs-dry-trim-potency-terpenes-mold-science' },
          ', Dec 26',
        ] },
        { parts: [
          { text: 'Small-Batch Lemon-Herb Infused Finishing Oil', href: '/blog/lemon-herb-infused-finishing-oil-science-recipe' },
          ', Dec 24',
        ] },
        { parts: [
          { text: 'How to Protect Your Terpenes After Harvest', href: '/blog/protect-terpenes-after-harvest-drying-storage-science' },
          ', Dec 21',
        ] },
        { parts: [
          { text: 'Are You Wasting Money on Bloom Boosters?', href: '/blog/bloom-boosters-phosphorus-research' },
          ', Dec 20',
        ] },
        { parts: [
          { text: 'World legal map', href: '/legal-map' },
          ', now a rotating 3D globe with smoother hovering. No legal status changes this month.',
        ] },
        { parts: [
          { text: 'Community forum', href: '/forum' },
          ', now in the main menu, along with a new ',
          { text: 'Privacy Policy', href: '/privacy' },
          ' and ',
          { text: 'Terms of Service', href: '/terms' },
        ] },
      ] },

      { type: 'h2', text: '💬 User Question of the Month' },
      { type: 'p', text: "Your question could be featured next month! Ask anything in the forum. The only dumb questions are the ones you don't ask." },
      { type: 'p', text: 'The best way to grow is the one you choose for yourself. Now you get to choose with the data in hand.' },
      { type: 'p', text: 'Learn, grow, and share,' },
      { type: 'p', text: 'MrGrowUrOwn' },

      { type: 'note', text: 'Cannabis laws vary widely. Nothing here is legal advice, so always check your local regulations.' },
      { type: 'note', text: AI_DISCLOSURE },

      { type: 'h2', text: 'Sources' },
      { type: 'ul', items: [
        { parts: [
          'UV and lighting: ',
          { text: 'Rodriguez-Morrison et al. (2021)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2021.725078/full' },
          ', ',
          { text: 'Frontiers in Plant Science (2022)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2022.974018/full' },
          ', ',
          { text: 'Westmoreland, Kusuma & Bugbee (2023)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2023.1220585/full' },
          ', ',
          { text: 'Westmoreland, Kusuma & Bugbee (2021)', href: 'https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0248988' },
        ] },
        { parts: [
          'Phosphorus: ',
          { text: 'Hershkowitz, Westmoreland & Bugbee (2025)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2025.1433985/full' },
          ', ',
          { text: 'Westmoreland & Bugbee (2022)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2022.1015652/full' },
        ] },
        { parts: [
          'Drying and storage: ',
          { text: 'Mallis et al. (2026)', href: 'https://link.springer.com/article/10.1186/s42238-026-00514-9' },
          ', ',
          { text: 'Spadafora et al. (2024)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11180634/' },
          ', ',
          { text: 'Milay et al. (2020)', href: 'https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2020.583605/full' },
        ] },
        { parts: [
          'Trimming: ',
          { text: 'Brikenstein et al. (2024)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11249524/' },
          ', ',
          { text: 'Punja et al. (2023)', href: 'https://www.frontiersin.org/journals/microbiology/articles/10.3389/fmicb.2023.1192035/full' },
        ] },
        { parts: [
          'Decarb and dosing: ',
          { text: 'Baratta et al. (2019)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6603222/' },
          ', ',
          { text: 'Lunn et al. (2019)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6922062/' },
          ', ',
          { text: 'Ramella et al. (2020)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7412533/' },
          ', ',
          { text: 'Carrera et al. (2026)', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13688481/' },
        ] },
      ] },
    ],
  },
]

export function getIssue(slug) {
  return issues.find((issue) => issue.slug === slug)
}

export function getLatestIssue() {
  return issues[0]
}
