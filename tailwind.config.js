export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#070709',
        surface: '#111114',
        elevated: '#18181d',
        line: 'rgba(255,255,255,0.08)',
        lineStrong: 'rgba(255,255,255,0.16)',
        ink: '#f1f1f3',
        muted: '#a1a1aa',
        dim: '#6e6e7a',
        accent: '#ff6a00',
        accentSoft: '#ff9040',
        accentDeep: '#c84b00',
        ember: '#ff4500',
        push: '#ff7a18',
        pull: '#ff9d42',
        legs: '#ff5722',
        core: '#ffb347',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
