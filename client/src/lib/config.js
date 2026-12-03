// Single place to rename the product and tune occasions/themes/templates.
// NOTE: OCCASION ids and THEME ids must also exist in server/index.js (OCCASION_IDS, THEME_IDS).
export const BRAND = "Wishly";

export const THEMES = [
  { id: "midnight", label: "Midnight", swatch: ["#1a0b2e", "#7a2a5a", "#ffb454"] },
  { id: "rose", label: "Rose", swatch: ["#2b0a1a", "#ff5c8a", "#ffd6e0"] },
  { id: "sunrise", label: "Sunrise", swatch: ["#1e1b4b", "#ff8a4c", "#ffe29a"] },
  { id: "pastel", label: "Dreamy", swatch: ["#2a2358", "#c79bd9", "#ffd9ec"] },
  { id: "neon", label: "Neon Party", swatch: ["#07061a", "#ff3df0", "#39ffb6"] },
  { id: "royal", label: "Royal Gold", swatch: ["#0f0a05", "#7a5a14", "#f5d06f"] },
  { id: "retro", label: "Retro Film", swatch: ["#1c1208", "#a8742f", "#ffd9a0"] },
  { id: "kawaii", label: "Kawaii", swatch: ["#3b0f3f", "#ff7ac6", "#fff0a8"] },
  { id: "romantic", label: "Dark Romantic", swatch: ["#0b0307", "#6e0f2e", "#ff8da1"] },
];
export const THEME_IDS = THEMES.map((t) => t.id);

export const DEFAULT_REASONS = [
  "You make ordinary days feel special.",
  "Your smile changes the mood of any room.",
  "You're kind in ways you don't even notice.",
  "The world is simply better with you in it.",
];

// centerpiece: "cake" (candles, optional mic-blow) | "lamps" (tap to light). lamp: diya | lantern | star | heart
export const OCCASIONS = [
  {
    id: "birthday", label: "Birthday", emoji: "🎂", centerpiece: "cake", tune: true,
    number: { label: "Turning", intro: "and just like that, you're turning", outro: "", def: 21 },
    kicker: "make a wish…", headline: ["Happy", "Birthday"], teaser: "to someone worth celebrating",
    lead: "Happy Birthday,", greeting: "Happy Birthday! ❤️", finale: ["HAPPY", "BIRTHDAY"],
    centerTitle: "First things first 🎂", loadFirst: "Baking the cake", reasonsLabel: "Reasons they're loved",
    balloonSub: "Each one holds a reason you're loved.", reasonTag: "Reason no.",
  },
  {
    id: "anniversary", label: "Anniversary", emoji: "💍", centerpiece: "cake", tune: false,
    number: { label: "Years together", intro: "celebrating", outro: "years of love", def: 1 },
    kicker: "a toast to us…", headline: ["Happy", "Anniversary"], teaser: "to a love worth celebrating",
    lead: "Happy Anniversary,", greeting: "Happy Anniversary! 💞", finale: ["HAPPY", "ANNIVERSARY"],
    centerTitle: "Let's celebrate 🥂", loadFirst: "Baking the cake", reasonsLabel: "Reasons they're loved",
    balloonSub: "Each one holds a reason I love you.", reasonTag: "Reason no.",
  },
  {
    id: "congrats", label: "Congrats", emoji: "🎉", centerpiece: "lamps", lamp: "star", tune: false, number: null,
    kicker: "something to celebrate…", headline: ["Heartiest", "Congrats"], teaser: "you absolutely did it",
    lead: "Congratulations,", greeting: "Congratulations! 🎉", finale: ["CONGRATS", ""],
    centerTitle: "Light up the stars ⭐", loadFirst: "Polishing the trophy", reasonsLabel: "Reasons we're proud",
    balloonSub: "Each one holds a reason we're proud of you.", reasonTag: "Proud reason no.",
  },
  {
    id: "farewell", label: "Farewell", emoji: "👋", centerpiece: "lamps", lamp: "lantern", tune: false, number: null,
    kicker: "before you go…", headline: ["Good", "Luck"], teaser: "you'll be missed, truly",
    lead: "All the best,", greeting: "Wishing you all the very best! 🌟", finale: ["GOOD", "LUCK"],
    centerTitle: "Light a lantern for the road 🏮", loadFirst: "Packing good wishes", reasonsLabel: "Reasons you'll be missed",
    balloonSub: "Each one holds a reason you'll be missed.", reasonTag: "Missed no.",
  },
  {
    id: "diwali", label: "Diwali", emoji: "🪔", centerpiece: "lamps", lamp: "diya", tune: false, number: null,
    kicker: "let the lights begin…", headline: ["Happy", "Diwali"], teaser: "may your home glow with joy",
    lead: "Happy Diwali,", greeting: "Happy Diwali! 🪔✨", finale: ["HAPPY", "DIWALI"],
    centerTitle: "Light the diyas 🪔", loadFirst: "Filling the diyas with oil", reasonsLabel: "Reasons you're loved",
    balloonSub: "Each one holds a reason you light up our lives.", reasonTag: "Reason no.",
  },
  {
    id: "eid", label: "Eid", emoji: "🌙", centerpiece: "lamps", lamp: "lantern", tune: false, number: null,
    kicker: "chand raat vibes…", headline: ["Eid", "Mubarak"], teaser: "may every dua be answered",
    lead: "Eid Mubarak,", greeting: "Eid Mubarak! 🌙✨", finale: ["EID", "MUBARAK"],
    centerTitle: "Light the lanterns 🏮", loadFirst: "Hanging the lanterns", reasonsLabel: "Reasons you're loved",
    balloonSub: "Each one holds a reason you're loved.", reasonTag: "Reason no.",
  },
  {
    id: "valentine", label: "Valentine", emoji: "💖", centerpiece: "lamps", lamp: "heart", tune: false, number: null,
    kicker: "psst… for you…", headline: ["Happy", "Valentine's"], teaser: "to my favourite person",
    lead: "Happy Valentine's,", greeting: "Happy Valentine's Day! 💖", finale: ["HAPPY", "VALENTINE'S"],
    centerTitle: "Light up the hearts 💗", loadFirst: "Wrapping my feelings", reasonsLabel: "Reasons I love you",
    balloonSub: "Each one holds a reason I love you.", reasonTag: "Reason no.",
  },
  {
    id: "justbecause", label: "Just because", emoji: "✨", centerpiece: "lamps", lamp: "star", tune: false, number: null,
    kicker: "no reason, just…", headline: ["Thinking", "of you"], teaser: "just because",
    lead: "Hey,", greeting: "Just wanted to make you smile 💛", finale: ["THINKING", "OF YOU"],
    centerTitle: "Light up the stars ⭐", loadFirst: "Gathering little joys", reasonsLabel: "Reasons you're special",
    balloonSub: "Each one holds a reason you're special.", reasonTag: "Reason no.",
  },
];
export const OCCASION_IDS = OCCASIONS.map((o) => o.id);
export const getOccasion = (id) => OCCASIONS.find((o) => o.id === id) || OCCASIONS[0];

const T = (id, label, text) => ({ id, label, text });
const SWEET = "May your smile always shine bright and your life be filled with happiness, love, and beautiful moments. May all your dreams come true. Keep smiling and stay amazing!";

export const TEMPLATES = {
  birthday: [
    T("sweet", "Sweet", SWEET),
    T("heartfelt", "Heartfelt", "Another year around the sun, and I'm so grateful you're in mine. Thank you for being exactly who you are. I hope today feels as special as you make everyone else feel."),
    T("funny", "Funny", "Congrats on surviving another year! You're not getting older, you're just levelling up. Eat the cake, ignore the calories, and know that you're ageing like fine wine. Or at least like decent cheese."),
    T("hinglish", "Hinglish", "Janamdin mubarak! Aaj ka din sirf tumhara hai. Khoob hasna, cake khana aur jee bhar ke enjoy karna. Tum hamesha aise hi khush raho, yahi dua hai."),
    T("short", "Short", "Wishing you a day full of laughter, cake, and everything you love. You deserve all of it."),
  ],
  anniversary: [
    T("sweet", "Sweet", "Every year with you feels like the best one yet. Thank you for the laughs, the patience and the love. Here's to many more together."),
    T("hinglish", "Hinglish", "Saalgirah mubarak! Tumhare saath har din special lagta hai. Is safar mein hamesha saath rehna, aur aise hi hasate rehna."),
    T("short", "Short", "Still choosing you, every single day. Happy anniversary."),
  ],
  congrats: [
    T("proud", "Proud", "I knew you could do it, and you did. All that hard work, all those late nights, it paid off. So proud of you!"),
    T("hinglish", "Hinglish", "Bahut bahut badhai! Teri mehnat rang layi. Tujh par humein bahut garv hai, aise hi aage badhte reh."),
    T("short", "Short", "You did it! Celebrate loudly today. You earned every bit of it."),
  ],
  farewell: [
    T("warm", "Warm", "It won't be the same without you, but I know great things are waiting. Thank you for everything. Stay in touch, always."),
    T("hinglish", "Hinglish", "Tumhare bina yahan sab suna lagega, par naye safar ke liye all the best! Milte rehna, aur kabhi bhoolna mat."),
    T("short", "Short", "Wishing you the very best on this new chapter. You'll be missed."),
  ],
  diwali: [
    T("warm", "Warm", "May this Diwali light up your life with joy, prosperity and peace. Wishing you and your family a sparkling festival of lights."),
    T("hinglish", "Hinglish", "Diwali ki dher saari shubhkamnayein! Aapka ghar khushiyon aur roshni se bhara rahe. Mithai zaroor khana!"),
    T("short", "Short", "Happy Diwali! May your days be bright and your heart lighter."),
  ],
  eid: [
    T("warm", "Warm", "Eid Mubarak! May Allah bless you with happiness, health and peace, and may every dua of yours be accepted."),
    T("hinglish", "Hinglish", "Eid Mubarak! Is khushi ke mauke par aapko aur aapke ghar walon ko dher saari duayein. Seviyan zaroor khana!"),
    T("short", "Short", "Eid Mubarak! Wishing you a day full of love and blessings."),
  ],
  valentine: [
    T("sweet", "Sweet", "You make my ordinary days feel like a movie. Thank you for being my person. I love you more than I can type."),
    T("hinglish", "Hinglish", "Tum ho toh sab kuch khoobsurat lagta hai. Meri life ka sabse achha hissa ho tum. Happy Valentine's Day!"),
    T("short", "Short", "Just you. Always you. Happy Valentine's Day."),
  ],
  justbecause: [
    T("sweet", "Sweet", "I was thinking of you today and wanted you to know you matter a lot to me. Hope this made you smile."),
    T("hinglish", "Hinglish", "Bas yun hi yaad aayi toh socha ek chhota sa surprise de doon. Hamesha muskuraate raho!"),
    T("short", "Short", "No reason. You're just awesome, and I wanted you to know."),
  ],
};
export const getTemplates = (occId) => TEMPLATES[occId] || TEMPLATES.birthday;
export const getDefaultMessage = (occId) => getTemplates(occId)[0].text;
