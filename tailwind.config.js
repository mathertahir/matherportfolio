/** Colours point at CSS variables (see src/tailwind.css), so one class works in both themes. */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./index.html', './js/*.js'],
  theme: {
    extend: {
      colors: {
        base: v('base'), raised: v('raised'), card: v('card'),
        ink: v('ink'), mute: v('mute'),
        accent: v('accent'), accent2: v('accent2'),
        line: 'var(--line)',
      },
      fontFamily: {
        display: ['"Funnel Display"', 'system-ui', 'sans-serif'],
        sans: ['"Funnel Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: { soft: 'var(--shadow)' },
      screens: { xs: '420px' },
    },
  },
};
