// src/features/story/storyScripts/slides.js
//
// All 4 story slides for "Leo's Fun Run Time".

export const STORY_SLIDES = [
  {
    title: "Leo's Fun Run Time 🏃",
    text: "Leo just finished the school Fun Run! The stopwatch shows his time: 14.368 seconds — that's a lot of digits! Maya wants to write his time on the results board in a way that's easy to read. Maya wonders... how can we simplify this number without changing what it really means?",
    highlight: "🤔  How can we simplify 14.368 seconds?",
    answer: null,
    narrationIdx: 0,
    img: '/assets/story/1.png'
  },
  {
    title: "Rounding to the Rescue! 🎯",
    text: "\"We can round it!\" says Maya. Rounding means finding the closest friendly number — a whole number, a tenth, or a hundredth — instead of using every single digit. The number stays close to the real value, just simpler to read and compare.",
    highlight: "🎯  Rounding = finding the closest simple number!",
    answer: null,
    narrationIdx: 1,
    img: '/assets/story/2.png'
  },
  {
    title: "The Rounding Rule 🔍",
    text: "Leo explained the rule: \"Look at the digit right after the place you're rounding to. If it's 5 or more, round up. If it's less than 5, round down.\" For 14.368 rounded to the nearest tenth, we look at the hundredths digit — 6. Since 6 is 5 or more, we round up to 14.4!",
    highlight: "🔍  5 or more, round up. Less than 5, round down!",
    answer: "Remember: find the place, look at the next digit, then round up or down!",
    narrationIdx: 2,
    img: '/assets/story/3.png'
  },
  {
    title: "Ready to Round! 🚀",
    text: "Maya and Leo posted every runner's time on the board — rounded and easy to read! \"Now let's practice rounding all kinds of decimals,\" said Leo. \"Are you ready?\"",
    highlight: "🚀  Rounding decimals — here we come!",
    answer: null,
    narrationIdx: 3,
    img: '/assets/story/4.png'
  },
];
