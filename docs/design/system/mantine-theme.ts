// AUTO-GENERATED — edit docs/design/identity/tokens.json, not this file.
// Source: docs/design/identity/tokens.json (W3C DTCG format)
// Target: Mantine v7 createTheme()

import type { MantineThemeOverride } from '@mantine/core';

// ─── Custom color scales (10-stop arrays required by Mantine v7) ──────────────
// Each array index 0–9 maps to the Mantine shade system.
// Shade [7] = default light mode, shade [5] = dark mode (per primaryShade below).

const liquidBlue: [string, string, string, string, string, string, string, string, string, string] = [
  '#EBF3FF', // 0 — lightest tint
  '#CCE2FF', // 1
  '#99C4FF', // 2
  '#66A6FF', // 3
  '#3388FF', // 4
  '#0A84FF', // 5 — dark-mode primary (brand.primary.dark)
  '#0070E0', // 6
  '#0062CC', // 7 — light-mode primary (brand.primary.light, 5.80:1 on white)
  '#0052A8', // 8
  '#003D7A', // 9
];

const liquidViolet: [string, string, string, string, string, string, string, string, string, string] = [
  '#F0EFFE', // 0
  '#DDD9FC', // 1
  '#BCB9F9', // 2
  '#9B99F8', // 3
  '#7B79F7', // 4 — dark-mode secondary (brand.secondary.dark)
  '#6765E0', // 5
  '#5856D6', // 6 — light-mode secondary (brand.secondary.light, 5.65:1 on white)
  '#4745B8', // 7
  '#363499', // 8
  '#25247A', // 9
];

const liquidTeal: [string, string, string, string, string, string, string, string, string, string] = [
  '#E6F7F5', // 0
  '#C2EDE8', // 1
  '#8FD9D3', // 2
  '#5CC5BD', // 3
  '#30D5C8', // 4 — dark-mode accent (brand.accent.dark, 9.15:1 on #0D0D1A)
  '#1FBFB2', // 5
  '#12A396', // 6
  '#0D8C81', // 7
  '#0F7B6C', // 8 — light-mode accent (brand.accent.light, 5.16:1 on white)
  '#0F5E5E', // 9 — priority-low label (7.55:1 on white)
];

const semanticRed: [string, string, string, string, string, string, string, string, string, string] = [
  '#FFF0F0', // 0
  '#FFD6D6', // 1
  '#FFADAD', // 2
  '#FF8484', // 3
  '#F05C5C', // 4
  '#E03535', // 5
  '#C0392B', // 6 — error (5.44:1 on white)
  '#B91C1C', // 7 — priority-high label (6.47:1 on white)
  '#9B1818', // 8
  '#7A1313', // 9
];

const semanticAmber: [string, string, string, string, string, string, string, string, string, string] = [
  '#FFF8E6', // 0
  '#FFEDB8', // 1
  '#FFD980', // 2
  '#FFC147', // 3
  '#FFAA14', // 4
  '#CC8000', // 5
  '#A86A00', // 6
  '#995C00', // 7 — warning (5.40:1 on white)
  '#92400E', // 8 — priority-medium label (7.09:1 on white)
  '#7A3409', // 9
];

const semanticGreen: [string, string, string, string, string, string, string, string, string, string] = [
  '#E9F7EC', // 0
  '#C3EACD', // 1
  '#8DD6A2', // 2
  '#57C277', // 3
  '#2EA854', // 4
  '#239444', // 5
  '#1D8439', // 6
  '#1A7434', // 7
  '#1A7A34', // 8 — success (5.42:1 on white)
  '#145C27', // 9
];

// Neutral scale — maps directly to palette.json neutral.* values
const neutral: [string, string, string, string, string, string, string, string, string, string] = [
  '#F9F9FB', // 0 → neutral.50
  '#F2F2F7', // 1 → neutral.100  (light glass surface simulation)
  '#E5E5EA', // 2 → neutral.200
  '#D1D1D6', // 3 → neutral.300
  '#C7C7CC', // 4 → neutral.400
  '#AEAEB2', // 5 → neutral.500
  '#8E8E93', // 6 → neutral.600  (dark-mode muted text, 5.91:1 on #0D0D1A)
  '#636366', // 7 → neutral.700  (light-mode muted text, 5.37:1 on #F2F2F7)
  '#3A3A3C', // 8 → neutral.800
  '#1C1C1E', // 9 → neutral.900  (body text, 15.25:1 on #F2F2F7)
];

// ─── Theme ────────────────────────────────────────────────────────────────────

export const theme: MantineThemeOverride = {
  // ── Typography ──────────────────────────────────────────────────────────────
  // typography.font-family.sans — zero font payload, system-UI stack.
  // On macOS/iOS renders San Francisco. On Windows: Segoe UI via system-ui.
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, 'Helvetica Neue', Arial, sans-serif",

  // typography.font-family.mono
  fontFamilyMonospace:
    "'SF Mono', 'Fira Code', 'Fira Mono', 'JetBrains Mono', ui-monospace, 'Courier New', monospace",

  // typography.font-size.*
  fontSizes: {
    xs: '0.75rem',   // 12px
    sm: '0.875rem',  // 14px
    md: '1rem',      // 16px
    lg: '1.125rem',  // 18px
    xl: '1.25rem',   // 20px
  },

  // ── Color system ─────────────────────────────────────────────────────────────
  primaryColor: 'liquidBlue',

  // Light-mode shade 7 (#0062CC, 5.80:1 on white)
  // Dark-mode shade 5 (#0A84FF, 5.28:1 on #0D0D1A)
  primaryShade: { light: 7, dark: 5 },

  black: '#1C1C1E',   // color.surface.text-primary — 15.25:1 on #F2F2F7
  white: '#F2F2F7',   // color.surface.text-primary-dark — 17.27:1 on #0D0D1A

  colors: {
    liquidBlue,
    liquidViolet,
    liquidTeal,
    semanticRed,
    semanticAmber,
    semanticGreen,
    neutral,
  },

  // ── Spacing (4px base grid) ──────────────────────────────────────────────────
  spacing: {
    xs: '0.5rem',   // spacing.2  —  8px
    sm: '0.75rem',  // spacing.3  — 12px
    md: '1rem',     // spacing.4  — 16px
    lg: '1.5rem',   // spacing.6  — 24px
    xl: '2rem',     // spacing.8  — 32px
  },

  // ── Radius ───────────────────────────────────────────────────────────────────
  radius: {
    xs: '0',        // border-radius.none
    sm: '0.25rem',  // border-radius.sm — 4px  (inline chips)
    md: '0.5rem',   // border-radius.md — 8px  (inputs, buttons)
    lg: '0.75rem',  // border-radius.lg — 12px (cards, panels)
    xl: '1rem',     // border-radius.xl — 16px (large cards, modals)
  },

  defaultRadius: 'lg', // card/panel default — 12px

  // ── Line heights ─────────────────────────────────────────────────────────────
  lineHeights: {
    xs: '1rem',
    sm: '1.25rem',
    md: '1.5rem',
    lg: '1.75rem',
    xl: '1.75rem',
  },

  // ── Component overrides ───────────────────────────────────────────────────────
  components: {
    // Paper — glass background by default.
    // backdrop-filter requires the consumer to add position: relative and
    // overflow: hidden on the container so the blur clips correctly.
    Paper: {
      defaultProps: {
        radius: 'lg',
      },
      styles: {
        root: {
          background: 'var(--color-surface-glass-primary-bg)',
          backdropFilter: 'var(--color-surface-glass-primary-backdrop)',
          WebkitBackdropFilter: 'var(--color-surface-glass-primary-backdrop)',
          border: '1px solid var(--color-surface-glass-primary-border)',
          boxShadow: 'var(--shadow-glass-lg)',
          color: 'var(--color-surface-text-primary)',
        },
      },
    },

    // Button — primary = liquid glass blue.
    // Uses CSS vars so dark-mode override in tokens.css takes effect automatically.
    Button: {
      defaultProps: {
        radius: 'md',
      },
      styles: (theme: MantineThemeOverride, props: { variant?: string }) => ({
        root: {
          // Primary variant: opaque brand button with focus ring
          ...(props.variant === 'filled' || !props.variant
            ? {
                background: 'var(--color-brand-primary-light)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 'var(--typography-font-size-sm)',
                letterSpacing: '0.025em',
                boxShadow: 'var(--shadow-glass-sm)',
                transition: `box-shadow var(--animation-duration-normal) var(--animation-easing-standard),
                             transform var(--animation-duration-fast) var(--animation-easing-standard)`,
                '&:hover': {
                  background: '#0052A8',
                  boxShadow: 'var(--shadow-glass-md)',
                },
                '&:focus-visible': {
                  outline: 'none',
                  boxShadow: 'var(--shadow-focus-ring)',
                },
                '&:active': {
                  transform: 'scale(0.98)',
                },
              }
            : {}),
          // Glass/ghost variant
          ...(props.variant === 'subtle'
            ? {
                background: 'var(--color-surface-glass-subtle-bg)',
                backdropFilter: 'var(--color-surface-glass-subtle-backdrop)',
                WebkitBackdropFilter: 'var(--color-surface-glass-subtle-backdrop)',
                border: '1px solid var(--color-surface-glass-subtle-border)',
                color: 'var(--color-brand-primary-light)',
                '&:hover': {
                  background: 'var(--color-surface-glass-primary-bg)',
                },
              }
            : {}),
        },
      }),
    },

    // Badge — priority color variants.
    // Usage: <Badge variant="priority-high" | "priority-medium" | "priority-low">
    // Falls back to neutral glass for other/default variants.
    Badge: {
      defaultProps: {
        radius: 'sm',
        size: 'sm',
      },
      styles: (theme: MantineThemeOverride, props: { variant?: string }) => ({
        root: {
          fontWeight: 600,
          fontSize: 'var(--typography-font-size-xs)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          boxShadow: 'var(--shadow-glass-sm)',

          ...(props.variant === 'priority-high'
            ? {
                background: 'var(--color-priority-high-badge-bg)',
                border: '1px solid var(--color-priority-high-badge-border)',
                color: 'var(--color-priority-high-label)',
              }
            : {}),

          ...(props.variant === 'priority-medium'
            ? {
                background: 'var(--color-priority-medium-badge-bg)',
                border: '1px solid var(--color-priority-medium-badge-border)',
                color: 'var(--color-priority-medium-label)',
              }
            : {}),

          ...(props.variant === 'priority-low'
            ? {
                background: 'var(--color-priority-low-badge-bg)',
                border: '1px solid var(--color-priority-low-badge-border)',
                color: 'var(--color-priority-low-label)',
              }
            : {}),
        },
      }),
    },
  },
};
