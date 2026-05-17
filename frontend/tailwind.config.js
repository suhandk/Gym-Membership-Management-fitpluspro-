export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        midnight: '#050816',
        ink: '#0b1020',
        aura: '#8b5cf6',
        cyanGlow: '#22d3ee',
        ember: '#f97316'
      },
      boxShadow: {
        glow: '0 0 40px rgba(139, 92, 246, 0.22)'
      }
    }
  },
  plugins: []
};
