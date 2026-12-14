/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        fvh: {
          purple: '#3D1A8C',
          night: '#2A0F66',
          lilac: '#EDE7FA',
          yellow: '#FFC21A',
          orange: '#FF8A1F',
          cloud: '#F5F4F9',
          success: '#12A150',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
