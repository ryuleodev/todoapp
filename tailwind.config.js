/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary:       '#534AB7',
        'primary-light': '#EEEDFE',
        'primary-text':  '#3C3489',
        done:          '#1D9E75',
        'done-light':  '#E1F5EE',
        warn:          '#D85A30',
        danger:        '#E24B4A',
      },
      maxWidth: { app: '600px' },
      borderRadius: { card: '12px', pill: '20px' },
    },
  },
  plugins: [],
};
