# Rounding Decimals — Grade 5 Math Module

Interactive Grade 5 Math module teaching rounding of decimals (to the nearest
whole number, tenth, and hundredth) through a 5-phase guided journey:
**Wonder → Story → Simulate → Play → Reflect**.

Built with the same architecture/engine as the Grade 2 "Equal Groups"
multiplication module — only the content and a few interaction visuals
have been swapped for this topic.

## Quick start

```bash
npm install
npm run dev       # local dev server
npm run build      # production build → dist/
```

## Story artwork

The story phase ships with generated placeholder illustrations at
`src/assets/story/1.png` … `4.png`. Replace them with your own artwork —
see `src/assets/story/README.md` for the exact size (1600×640 px) and
per-slide content.

## Optional: narration audio

No pre-generated voice audio ships with this module (`src/utils/audioMap.js`
is empty) — narration text still exists and the module works fine with
narration silently skipped. To generate real audio with ElevenLabs:

```bash
echo "VITE_ELEVENLABS_API_KEY=your_key_here" > .env.local
npm run generate-audio
```

## What's different from the reference module

- **Content**: all story/wonder/simulate/play/reflect text rewritten for
  rounding decimals (characters: Maya, Leo, and mascot Ollie the Owl).
- **New visuals**: `NumberLineDiagram` and `PlaceValueChart` replace the
  array/basket visuals, used across Simulate and Play.
- **New Simulate stations**: Round on the Line, Place Value Spotlight,
  Round It Out (decimal-aware number pad).
- **Question bank**: 100 procedurally generated questions across 10
  question types (`src/core/questions/questionBank.js`), built on a
  precise string-based rounding engine (`src/core/decimals/rounding.js`)
  that avoids floating-point rounding errors.
- **Larger fonts**: Simulate and Play/game screens use bigger text and
  bigger tap targets for readability; Story/Wonder/Reflect sizing is
  unchanged from the reference module.
