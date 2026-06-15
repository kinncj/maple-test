import React from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type GlassPanelVariant = 'primary' | 'subtle' | 'dark';

export interface GlassPanelProps {
  children: React.ReactNode;
  /** Visual treatment. primary = main card, subtle = nested/list item, dark = dark-mode override */
  variant?: GlassPanelVariant;
  /** Additional CSS class names — merged with component classes */
  className?: string;
  /** Forwarded to the root <div>. Use for aria attributes, data attributes, etc. */
  style?: React.CSSProperties;
}

// ─── Per-variant styles resolved from CSS custom properties ───────────────────
// Values reference --color-surface-glass-* vars defined in tokens.css.

const VARIANT_STYLES: Record<GlassPanelVariant, React.CSSProperties> = {
  primary: {
    background:      'var(--color-surface-glass-primary-bg)',
    border:          '1px solid var(--color-surface-glass-primary-border)',
    backdropFilter:  'var(--color-surface-glass-primary-backdrop)',
    WebkitBackdropFilter: 'var(--color-surface-glass-primary-backdrop)',
    boxShadow:       'var(--shadow-glass-lg)',
    borderRadius:    'var(--radius-xl)',
  },
  subtle: {
    background:      'var(--color-surface-glass-subtle-bg)',
    border:          '1px solid var(--color-surface-glass-subtle-border)',
    backdropFilter:  'var(--color-surface-glass-subtle-backdrop)',
    WebkitBackdropFilter: 'var(--color-surface-glass-subtle-backdrop)',
    boxShadow:       'var(--shadow-glass-md)',
    borderRadius:    'var(--radius-lg)',
  },
  dark: {
    background:      'var(--color-surface-glass-dark-bg)',
    border:          '1px solid var(--color-surface-glass-dark-border)',
    backdropFilter:  'var(--color-surface-glass-dark-backdrop)',
    WebkitBackdropFilter: 'var(--color-surface-glass-dark-backdrop)',
    boxShadow:       'var(--shadow-glass-lg)',
    borderRadius:    'var(--radius-xl)',
  },
};

const BASE_STYLES: React.CSSProperties = {
  position:    'relative',
  overflow:    'hidden',
  color:       'var(--color-surface-text-primary)',
  fontFamily:  'var(--typography-font-family-sans)',
  fontSize:    'var(--typography-font-size-md)',
  lineHeight:  'var(--typography-line-height-md)',
  transition:
    'box-shadow var(--animation-duration-normal) var(--animation-easing-standard), ' +
    'transform  var(--animation-duration-normal) var(--animation-easing-standard)',
};

// ─── Component ────────────────────────────────────────────────────────────────

const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  function GlassPanel(
    { children, variant = 'primary', className, style, ...rest },
    ref,
  ) {
    const variantStyle = VARIANT_STYLES[variant];

    return (
      <div
        ref={ref}
        className={className}
        style={{
          ...BASE_STYLES,
          ...variantStyle,
          ...style,
        }}
        {...rest}
      >
        {children}
      </div>
    );
  },
);

GlassPanel.displayName = 'GlassPanel';

export default GlassPanel;
