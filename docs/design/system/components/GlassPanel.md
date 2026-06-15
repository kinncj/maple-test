# Component: GlassPanel

Frosted-glass container. Floats above the deep blue-purple page gradient via
`backdrop-filter: blur()` + `rgba` background. Three surface variants.

## Tokens Consumed

| Slot | Token | Resolved value |
|---|---|---|
| Background (primary) | `color.surface.glass-primary.bg` | `rgba(255,255,255,0.72)` |
| Background (subtle) | `color.surface.glass-subtle.bg` | `rgba(255,255,255,0.45)` |
| Background (dark) | `color.surface.glass-dark.bg` | `rgba(28,28,46,0.75)` |
| Border (primary) | `color.surface.glass-primary.border` | `rgba(255,255,255,0.35)` |
| Border (subtle) | `color.surface.glass-subtle.border` | `rgba(255,255,255,0.20)` |
| Border (dark) | `color.surface.glass-dark.border` | `rgba(255,255,255,0.12)` |
| Backdrop filter (primary) | `color.surface.glass-primary.backdrop-filter` | `blur(20px) saturate(180%)` |
| Backdrop filter (subtle) | `color.surface.glass-subtle.backdrop-filter` | `blur(12px) saturate(140%)` |
| Backdrop filter (dark) | `color.surface.glass-dark.backdrop-filter` | `blur(20px) saturate(160%)` |
| Shadow (primary / dark) | `shadow.glass-lg` | `0 8px 32px rgba(0,0,0,0.24), 0 4px 12px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.45)` |
| Shadow (subtle) | `shadow.glass-md` | `0 4px 16px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.10), inset 0 1px 0 rgba(255,255,255,0.40)` |
| Border radius (primary / dark) | `border-radius.xl` | `1rem` (16px) |
| Border radius (subtle) | `border-radius.lg` | `0.75rem` (12px) |
| Text color | `color.surface.text-primary` | `#1C1C1E` |
| Font | `typography.font-family.sans` | `-apple-system, BlinkMacSystemFont, 'SF Pro Display', ...` |
| Font size | `typography.font-size.md` | `1rem` (16px) |
| Line height | `typography.line-height.md` | `1.5rem` (24px) |

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `React.ReactNode` | — | Panel content |
| `variant` | `'primary' \| 'subtle' \| 'dark'` | `'primary'` | Surface treatment |
| `className` | `string` | — | Merged onto root `<div>` |
| `style` | `React.CSSProperties` | — | Inline overrides (applied last) |

## Variants

| Variant | When to use | Token overrides vs primary |
|---|---|---|
| `primary` | Main cards, modals, app containers | — (baseline) |
| `subtle` | Nested list items, secondary panels within a primary panel | `bg` → 45% white, `border` → 20% white, `backdrop` → blur(12px) saturate(140%), `shadow` → glass-md, `radius` → lg |
| `dark` | Dark-mode explicit surfaces; panels on lighter overlays | `bg` → rgba(28,28,46,0.75), `border` → 12% white, `backdrop` → blur(20px) saturate(160%) |

## Usage Notes

- The parent container must have `position: relative` and ideally a defined background (the gradient) for `backdrop-filter` to have something to blur.
- `overflow: hidden` is set on the component itself to clip the blur to the border radius.
- `WebkitBackdropFilter` is set alongside `backdropFilter` for Safari ≥ 9 compatibility.
- For keyboard focus within the panel, consumers should ensure interactive children use `--shadow-focus-ring` via `:focus-visible`.
- The `dark` variant does not automatically activate on `prefers-color-scheme: dark` — the page-level CSS media query in `tokens.css` swaps `--color-surface-glass-primary-*` vars, so `variant="primary"` will adapt automatically in dark mode. Use `variant="dark"` for explicit dark surfaces regardless of color scheme.
