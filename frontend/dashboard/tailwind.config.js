/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        raahat: {
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          critical: '#ef4444',
          high: '#f59e0b',
          medium: '#3b82f6',
          low: '#10b981',
          accent: '#0284c7'
        }
      }
    },
  },
  plugins: [],
}
