/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fredoka One"', 'Fredoka', 'Nunito', 'sans-serif'],
        body: ['Nunito', 'Inter', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.875rem', { lineHeight: '1.35rem' }],
        'sm': ['1rem', { lineHeight: '1.5rem' }],
        'base': ['1.125rem', { lineHeight: '1.7rem' }],
        'lg': ['1.25rem', { lineHeight: '1.8rem' }],
        'xl': ['1.45rem', { lineHeight: '1.95rem' }],
        '2xl': ['1.75rem', { lineHeight: '2.2rem' }],
        '3xl': ['2.15rem', { lineHeight: '2.5rem' }],
        '4xl': ['2.65rem', { lineHeight: '2.9rem' }],
      },
      colors: {
        primary: '#8b5cf6',
        gold: '#facc15',
        wonder: '#c084fc',
        story: '#fb923c',
        simulate: '#38bdf8',
        play: '#4ade80',
        reflect: '#818cf8',
        world0: '#ff7043',
        world1: '#4caf50',
        world2: '#0ea5e9',
        world3: '#ffd54f',
        world4: '#ef5350',
        world5: '#9c27b0',
        world6: '#ff5722',
        world7: '#3f51b5',
        world8: '#e91e63',
        world9: '#00bcd4',
      },
    },
  },
  plugins: [],
};
