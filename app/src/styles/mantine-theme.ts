import type { MantineThemeOverride } from '@mantine/core';

// ─── Custom color scales (10-stop arrays required by Mantine v7) ──────────────

const liquidBlue: [string, string, string, string, string, string, string, string, string, string] = [
  '#EBF3FF',
  '#CCE2FF',
  '#99C4FF',
  '#66A6FF',
  '#3388FF',
  '#0A84FF',
  '#0070E0',
  '#0062CC',
  '#0052A8',
  '#003D7A',
];

const liquidViolet: [string, string, string, string, string, string, string, string, string, string] = [
  '#F0EFFE',
  '#DDD9FC',
  '#BCB9F9',
  '#9B99F8',
  '#7B79F7',
  '#6765E0',
  '#5856D6',
  '#4745B8',
  '#363499',
  '#25247A',
];

const liquidTeal: [string, string, string, string, string, string, string, string, string, string] = [
  '#E6F7F5',
  '#C2EDE8',
  '#8FD9D3',
  '#5CC5BD',
  '#30D5C8',
  '#1FBFB2',
  '#12A396',
  '#0D8C81',
  '#0F7B6C',
  '#0F5E5E',
];

const semanticRed: [string, string, string, string, string, string, string, string, string, string] = [
  '#FFF0F0',
  '#FFD6D6',
  '#FFADAD',
  '#FF8484',
  '#F05C5C',
  '#E03535',
  '#C0392B',
  '#B91C1C',
  '#9B1818',
  '#7A1313',
];

const semanticAmber: [string, string, string, string, string, string, string, string, string, string] = [
  '#FFF8E6',
  '#FFEDB8',
  '#FFD980',
  '#FFC147',
  '#FFAA14',
  '#CC8000',
  '#A86A00',
  '#995C00',
  '#92400E',
  '#7A3409',
];

const semanticGreen: [string, string, string, string, string, string, string, string, string, string] = [
  '#E9F7EC',
  '#C3EACD',
  '#8DD6A2',
  '#57C277',
  '#2EA854',
  '#239444',
  '#1D8439',
  '#1A7434',
  '#1A7A34',
  '#145C27',
];

const neutral: [string, string, string, string, string, string, string, string, string, string] = [
  '#F9F9FB',
  '#F2F2F7',
  '#E5E5EA',
  '#D1D1D6',
  '#C7C7CC',
  '#AEAEB2',
  '#8E8E93',
  '#636366',
  '#3A3A3C',
  '#1C1C1E',
];

// ─── Theme ────────────────────────────────────────────────────────────────────

export const theme: MantineThemeOverride = {
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, 'Helvetica Neue', Arial, sans-serif",
  fontFamilyMonospace:
    "'SF Mono', 'Fira Code', 'Fira Mono', 'JetBrains Mono', ui-monospace, 'Courier New', monospace",
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  primaryColor: 'liquidBlue',
  primaryShade: { light: 7, dark: 5 },
  black: '#1C1C1E',
  white: '#F2F2F7',
  colors: {
    liquidBlue,
    liquidViolet,
    liquidTeal,
    semanticRed,
    semanticAmber,
    semanticGreen,
    neutral,
  },
  spacing: {
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
  },
  radius: {
    xs: '0',
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
  defaultRadius: 'lg',
  lineHeights: {
    xs: '1rem',
    sm: '1.25rem',
    md: '1.5rem',
    lg: '1.75rem',
    xl: '1.75rem',
  },
};
