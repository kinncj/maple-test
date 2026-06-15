// AUTO-GENERATED — edit docs/design/identity/tokens.json, not this file.
// Source: docs/design/identity/tokens.json (W3C DTCG format)
// Target: Tailwind CSS v3 — theme.extend

import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],

  theme: {
    extend: {
      // ── Colors ───────────────────────────────────────────────────────────────
      // All values resolved from tokens.json — no raw hex introduced here.
      colors: {
        brand: {
          primary: {
            DEFAULT: '#0062CC',  // color.brand.primary.light  (5.80:1 on white)
            dark:    '#0A84FF',  // color.brand.primary.dark   (5.28:1 on #0D0D1A)
          },
          secondary: {
            DEFAULT: '#5856D6',  // color.brand.secondary.light (5.65:1 on white)
            dark:    '#7B79F7',  // color.brand.secondary.dark  (5.10:1 on #0D0D1A)
          },
          accent: {
            DEFAULT: '#0F7B6C',  // color.brand.accent.light   (5.16:1 on white)
            dark:    '#30D5C8',  // color.brand.accent.dark    (9.15:1 on #0D0D1A)
          },
        },

        semantic: {
          success: '#1A7A34',    // 5.42:1 on white
          warning: '#995C00',    // 5.40:1 on white
          error:   '#C0392B',    // 5.44:1 on white
          info:    '#0062CC',    // 5.80:1 on white (= brand.primary.light)
        },

        priority: {
          high: {
            label:  '#B91C1C',                   // 6.47:1 on white
            'badge-bg':     'rgba(185,28,28,0.12)',
            'badge-border': 'rgba(185,28,28,0.25)',
          },
          medium: {
            label:  '#92400E',                   // 7.09:1 on white
            'badge-bg':     'rgba(146,64,14,0.10)',
            'badge-border': 'rgba(146,64,14,0.22)',
          },
          low: {
            label:  '#0F5E5E',                   // 7.55:1 on white
            'badge-bg':     'rgba(15,94,94,0.10)',
            'badge-border': 'rgba(15,94,94,0.20)',
          },
        },

        neutral: {
          50:  '#F9F9FB',
          100: '#F2F2F7',
          200: '#E5E5EA',
          300: '#D1D1D6',
          400: '#C7C7CC',
          500: '#AEAEB2',
          600: '#8E8E93',  // dark-mode muted text (5.91:1 on #0D0D1A)
          700: '#636366',  // light-mode muted text (5.37:1 on #F2F2F7)
          800: '#3A3A3C',
          900: '#1C1C1E',  // body text (15.25:1 on #F2F2F7)
        },

        surface: {
          'page-bg':         '#0D0E2A',
          'text-primary':    '#1C1C1E',
          'text-muted':      '#636366',
          'text-completed':  '#7C7C80',   // 3.73:1 — large/decorative text only
          'text-dark':       '#F2F2F7',
          'text-muted-dark': '#8E8E93',
          // Glass backgrounds — use as Tailwind arbitrary values or via CSS vars
          'glass-primary':   'rgba(255,255,255,0.72)',
          'glass-subtle':    'rgba(255,255,255,0.45)',
          'glass-dark':      'rgba(28,28,46,0.75)',
        },
      },

      // ── Font families ─────────────────────────────────────────────────────────
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          "'SF Pro Display'",
          "'SF Pro Text'",
          'system-ui',
          "'Helvetica Neue'",
          'Arial',
          'sans-serif',
        ],
        mono: [
          "'SF Mono'",
          "'Fira Code'",
          "'Fira Mono'",
          "'JetBrains Mono'",
          'ui-monospace',
          "'Courier New'",
          'monospace',
        ],
      },

      // ── Font sizes ────────────────────────────────────────────────────────────
      fontSize: {
        xs:  ['0.75rem',  { lineHeight: '1rem'    }],   // 12px / 16px
        sm:  ['0.875rem', { lineHeight: '1.25rem' }],   // 14px / 20px
        md:  ['1rem',     { lineHeight: '1.5rem'  }],   // 16px / 24px
        lg:  ['1.125rem', { lineHeight: '1.75rem' }],   // 18px / 28px
        xl:  ['1.25rem',  { lineHeight: '1.75rem' }],   // 20px / 28px
        '2xl': ['1.5rem',   { lineHeight: '2rem'  }],   // 24px / 32px
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px / 36px
        '4xl': ['2.25rem',  { lineHeight: '2.5rem'  }], // 36px / 40px
      },

      // ── Font weights ──────────────────────────────────────────────────────────
      fontWeight: {
        regular:  '400',
        medium:   '500',
        semibold: '600',
        bold:     '700',
      },

      // ── Spacing (4px base grid) ───────────────────────────────────────────────
      // Tailwind's default scale is preserved; this extends with named tokens.
      spacing: {
        '1':  '0.25rem',   //  4px
        '2':  '0.5rem',    //  8px
        '3':  '0.75rem',   // 12px
        '4':  '1rem',      // 16px
        '5':  '1.25rem',   // 20px
        '6':  '1.5rem',    // 24px
        '8':  '2rem',      // 32px
        '10': '2.5rem',    // 40px
        '12': '3rem',      // 48px
        '16': '4rem',      // 64px
        '20': '5rem',      // 80px
        '24': '6rem',      // 96px
      },

      // ── Border radius ─────────────────────────────────────────────────────────
      borderRadius: {
        none: '0',
        sm:   '0.25rem',   //  4px — inline chips
        md:   '0.5rem',    //  8px — inputs, buttons
        lg:   '0.75rem',   // 12px — cards, panels
        xl:   '1rem',      // 16px — large cards, modals
        '2xl':'1.5rem',    // 24px — hero glass panels
        full: '9999px',    // pill / circular
      },

      // ── Box shadows (glass depth) ─────────────────────────────────────────────
      boxShadow: {
        'glass-sm': '0 2px 8px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.35)',
        'glass-md': '0 4px 16px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.40)',
        'glass-lg': '0 8px 32px rgba(0,0,0,0.24), 0 4px 12px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.45)',
        'glass-xl': '0 16px 48px rgba(0,0,0,0.32), 0 8px 20px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.50)',
        'focus-ring':      '0 0 0 3px rgba(0,98,204,0.45)',
        'focus-ring-dark': '0 0 0 3px rgba(10,132,255,0.55)',
      },

      // ── Backdrop blur (glass effect) ──────────────────────────────────────────
      // Used via Tailwind's backdrop-blur utilities: backdrop-blur-glass-primary etc.
      backdropBlur: {
        'glass-primary': '20px',   // color.surface.glass-primary.backdrop-filter
        'glass-subtle':  '12px',   // color.surface.glass-subtle.backdrop-filter
        'glass-dark':    '20px',   // color.surface.glass-dark.backdrop-filter
      },

      // ── Transition durations ──────────────────────────────────────────────────
      transitionDuration: {
        instant: '0ms',
        fast:    '100ms',
        normal:  '200ms',
        slow:    '350ms',
        enter:   '250ms',
        exit:    '150ms',
      },

      // ── Transition timing functions ───────────────────────────────────────────
      transitionTimingFunction: {
        standard:    'cubic-bezier(0.4, 0, 0.2, 1)',
        decelerate:  'cubic-bezier(0, 0, 0.2, 1)',
        accelerate:  'cubic-bezier(0.4, 0, 1, 1)',
        spring:      'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },

  plugins: [],
};

export default config;
