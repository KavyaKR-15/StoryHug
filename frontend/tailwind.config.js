/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'oklch(var(--background-raw) / <alpha-value>)',
        primary: {
          light: 'oklch(var(--primary-light-raw) / <alpha-value>)',
          DEFAULT: 'oklch(var(--primary-raw) / <alpha-value>)',
          dark: 'oklch(var(--primary-dark-raw) / <alpha-value>)',
        },
        secondary: {
          light: 'oklch(var(--secondary-light-raw) / <alpha-value>)',
          DEFAULT: 'oklch(var(--secondary-raw) / <alpha-value>)',
          dark: 'oklch(var(--secondary-dark-raw) / <alpha-value>)',
        },
        accent: {
          light: 'oklch(var(--accent-light-raw) / <alpha-value>)',
          DEFAULT: 'oklch(var(--accent-raw) / <alpha-value>)',
          dark: 'oklch(var(--accent-dark-raw) / <alpha-value>)',
        },
        rosePeach: {
          light: 'oklch(var(--rosePeach-light-raw) / <alpha-value>)',
          DEFAULT: 'oklch(var(--rosePeach-raw) / <alpha-value>)',
          dark: 'oklch(var(--rosePeach-dark-raw) / <alpha-value>)',
        },
        muted: 'oklch(var(--muted-raw) / <alpha-value>)',
        destructive: 'oklch(var(--destructive-raw) / <alpha-value>)',
        kidsWarm: 'oklch(var(--background-raw) / <alpha-value>)',
      },
      fontFamily: {
        kids: ['Fredoka', 'sans-serif'],
        sans: ['Nunito', 'sans-serif'],
      },
      animation: {
        'bounce-slow': 'bounce 2.5s infinite',
        'wiggle': 'wiggle 1.5s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(1deg)' },
        }
      }
    },
  },
  plugins: [],
}
