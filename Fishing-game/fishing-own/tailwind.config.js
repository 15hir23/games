/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        water: {
          light: '#87CEEB',
          DEFAULT: '#5BA3C6',
          deep: '#2E6B8A',
          dark: '#1A4A5E',
        },
        coral: '#FF7F7F',
        sunshine: '#FFE066',
        seafoam: '#98D8C8',
        bubble: '#E0F7FA',
      },
      fontFamily: {
        bubbly: ['Fredoka', 'Comic Sans MS', 'cursive'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'swim': 'swim 8s linear infinite',
        'wave': 'wave 2s ease-in-out infinite',
        'sparkle': 'sparkle 0.6s ease-out forwards',
        'jump': 'jump 0.8s ease-out forwards',
        'wiggle': 'wiggle 0.5s ease-in-out',
        'bubble-rise': 'bubbleRise 2s ease-out forwards',
        'pulse-glow': 'pulseGlow 1s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        swim: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(calc(100vw + 100%))' },
        },
        wave: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-5px) rotate(2deg)' },
        },
        sparkle: {
          '0%': { transform: 'scale(0) rotate(0deg)', opacity: 1 },
          '100%': { transform: 'scale(1) rotate(180deg)', opacity: 0 },
        },
        jump: {
          '0%': { transform: 'translateY(0) scale(1)' },
          '30%': { transform: 'translateY(-120px) scale(1.3)' },
          '50%': { transform: 'translateY(-150px) scale(1.4)' },
          '100%': { transform: 'translateY(-200px) scale(1.2)', opacity: 0 },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-10deg)' },
          '75%': { transform: 'rotate(10deg)' },
        },
        bubbleRise: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: 1 },
          '100%': { transform: 'translateY(-100px) scale(0.5)', opacity: 0 },
        },
        pulseGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 10px rgba(255, 224, 102, 0.5))' },
          '50%': { filter: 'drop-shadow(0 0 25px rgba(255, 224, 102, 0.9))' },
        },
      },
    },
  },
  plugins: [],
}
