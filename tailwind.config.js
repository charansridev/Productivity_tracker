/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#000000',
        bone: '#FFFFFF',
        accent: '#EA1514',
        smoke: {
          1: '#1C1C1C',
          2: '#4A4A4A',
          3: '#A6A6A6'
        }
      },
      fontFamily: {
        dot: ['VT323', 'monospace'],
        body: ['Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        solid: '3px 3px 0 0 #000000',
        red: '3px 3px 0 0 #EA1514',
        'solid-sm': '2px 2px 0 0 #000000'
      }
    }
  },
  plugins: []
}