/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#ffffff',
        surface: '#f6f7f9',
        text: '#111418',
        muted: '#5b6470',
        border: '#e3e6ea',
        accent: '#4f46e5',
        success: '#16a34a',
        danger: '#dc2626',
      },
      borderRadius: {
        radius: '12px',
      },
    },
  },
  darkMode: 'class',
  plugins: [],
}
