import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        surface: {
          0: '#ffffff',
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
        },
        safe: { DEFAULT: '#059669', light: '#d1fae5', dark: '#065f46' },
        warn: { DEFAULT: '#d97706', light: '#fef3c7', dark: '#92400e' },
        danger: { DEFAULT: '#dc2626', light: '#fee2e2', dark: '#991b1b' },
        info: { DEFAULT: '#2563eb', light: '#dbeafe', dark: '#1e40af' },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        'card-md':
          '0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.08)',
        'card-lg':
          '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08)',
        brand: '0 4px 14px 0 rgb(124 58 237 / 0.25)',
        'inner-sm': 'inset 0 1px 2px 0 rgb(0 0 0 / 0.05)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'gradient-brand':
          'linear-gradient(135deg, #7c3aed 0%, #6d28d9 50%, #4c1d95 100%)',
        'gradient-hero':
          'linear-gradient(135deg, #2e1065 0%, #4c1d95 40%, #6d28d9 100%)',
        'gradient-card':
          'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
        'gradient-safe':
          'linear-gradient(135deg, #059669 0%, #047857 100%)',
        'gradient-danger':
          'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
        'gradient-surface':
          'linear-gradient(180deg, #ffffff 0%, #fafafa 100%)',
        'mesh-brand':
          'radial-gradient(at 40% 20%, hsla(265,100%,70%,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(280,100%,60%,0.10) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(240,100%,70%,0.10) 0px, transparent 50%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
