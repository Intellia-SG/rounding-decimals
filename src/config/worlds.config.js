// src/config/worlds.config.js
export const WORLDS = [
  { id: 0, name: 'Candy Land',     emoji: '🍬', accent: '#ff7043',
    description: 'Round sweet prices to the nearest cent',
    boss: { name: 'Sugar Rounder',   emoji: '🍭', reward: 'Sweet Rounder Badge 🍬' } },
  { id: 1, name: 'Jungle Trek',    emoji: '🌴', accent: '#4caf50',
    description: 'Round vine lengths measured through the jungle',
    boss: { name: 'Vine Estimator',  emoji: '🐍', reward: 'Jungle Rounder Badge 🌴' } },
  { id: 2, name: 'Ocean Deep',     emoji: '🌊', accent: '#0ea5e9',
    description: 'Round ocean depths to the nearest metre',
    boss: { name: 'Tide Rounder',    emoji: '🐙', reward: 'Ocean Rounder Badge 🌊' } },
  { id: 3, name: 'Sky Islands',    emoji: '☁️', accent: '#ffd54f',
    description: 'Round cloud heights floating above',
    boss: { name: 'Storm Rounder',   emoji: '⛈️', reward: 'Sky Rounder Badge ☁️' } },
  { id: 4, name: 'Volcano Peak',   emoji: '🌋', accent: '#ef5350',
    description: 'Round scorching lava temperatures',
    boss: { name: 'Magma Rounder',   emoji: '🔥', reward: 'Volcano Rounder Badge 🌋' } },
  { id: 5, name: 'Space Station',  emoji: '🚀', accent: '#9c27b0',
    description: 'Round distances between glittering stars',
    boss: { name: 'Comet Rounder',   emoji: '☄️', reward: 'Space Rounder Badge 🚀' } },
  { id: 6, name: 'Dragon Cave',    emoji: '🐉', accent: '#ff5722',
    description: 'Round the weight of glittering gem hoards',
    boss: { name: 'Ember Rounder',   emoji: '🐲', reward: 'Dragon Rounder Badge 🐉' } },
  { id: 7, name: 'Crystal Tower',  emoji: '💎', accent: '#3f51b5',
    description: 'Round crystal heights stacked to the sky',
    boss: { name: 'Prism Rounder',   emoji: '🔮', reward: 'Crystal Rounder Badge 💎' } },
  { id: 8, name: 'Rainbow Bridge', emoji: '🌈', accent: '#e91e63',
    description: 'Round the length of a sparkling rainbow',
    boss: { name: 'Rainbow Rounder', emoji: '🦄', reward: 'Rainbow Rounder Badge 🌈' } },
  { id: 9, name: 'Number Palace',  emoji: '🏰', accent: '#00bcd4',
    description: 'Master every rounding rule there is',
    boss: { name: 'Decimal Monarch', emoji: '👑', reward: 'Palace Rounder Badge 🏰' } },
];

// ── Play modes (within each world) ──
export const PLAY_MODES = [
  {
    id: 'guided',
    name: 'Guided Practice',
    icon: '🧭',
    desc: '5 questions with hints, no time pressure',
    questionCount: 5,
    hints: true,
    timed: false,
    lives: false,
  },
  {
    id: 'independent',
    name: 'Independent Practice',
    icon: '✍️',
    desc: '10 questions, no hints, full XP',
    questionCount: 10,
    hints: false,
    timed: false,
    lives: false,
  },
  {
    id: 'timed',
    name: 'Timed Challenge',
    icon: '⏱️',
    desc: '8 questions in 60 seconds, bonus XP',
    questionCount: 8,
    hints: false,
    timed: true,
    timeLimit: 60,
    lives: false,
  },
  {
    id: 'boss',
    name: 'Boss Battle',
    icon: '👑',
    desc: '5 questions, 3 lives — defeat the boss!',
    questionCount: 5,
    hints: false,
    timed: false,
    lives: true,
  },
];

// ── Badges ──
export const BADGES = [
  { id: 'first_round',      name: 'First Round',          icon: '🏅', desc: 'First correct answer' },
  { id: 'hot_streak',       name: 'Hot Streak',           icon: '🔥', desc: '5 consecutive correct' },
  { id: 'line_star',        name: 'Number Line Star',     icon: '🥈', desc: 'Completed Simulate' },
  { id: 'rounding_master',  name: 'Rounding Master',      icon: '🥇', desc: '80%+ correct overall' },
  { id: 'perfect_round',    name: 'Perfect Rounder',      icon: '💎', desc: 'A perfect world score' },
  { id: 'boss_slayer',      name: 'Boss Slayer',          icon: '👑', desc: 'Defeated a boss battle' },
  { id: 'full_journey',     name: 'Full Journey',         icon: '🌟', desc: 'Completed every phase' },
];

// ── XP economy ──
export const XP_REWARDS = {
  CORRECT: 10,
  STREAK_BONUS: 15, // on 5+ streak (replaces base)
  STATION_COMPLETE: 20,
  WORLD_COMPLETE: 50,
  BOSS_WIN: 100,
};
