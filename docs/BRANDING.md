# PlayNexus Branding

Guidelines for using PlayNexus Foundry's visual identity consistently.

## Logo

The PlayNexus mark is a hexagonal emblem with a layered inner core and a hot-to-violet gradient. It represents the nexus of tools coming together under one brand.

- **Do** use the SVG from `public/favicon.svg` for favicons and app icons.
- **Do not** redraw, distort, or recolor the mark in unintended ways.

## Color

| Token       | Light              | Dark               | Usage                 |
| ----------- | ------------------ | ------------------ | --------------------- |
| Brand ember | `hsl(14 86% 52%)`  | `hsl(14 86% 55%)`  | Primary, accents      |
| Brand forge | `hsl(263 68% 52%)` | `hsl(263 68% 60%)` | Gradients, highlights |
| Brand nexus | `hsl(200 92% 50%)` | `hsl(200 92% 55%)` | Tertiary accents      |

The signature gradient runs ember → forge → nexus at 135 degrees:

```css
background: linear-gradient(
  135deg,
  hsl(var(--brand-ember)),
  hsl(var(--brand-forge)) 55%,
  hsl(var(--brand-nexus))
);
```

## Typography

- **Display / headings:** Space Grotesk Variable
- **Body:** Inter Variable
- **Code / exports:** JetBrains Mono Variable

## Spacing & radius

- Base radius: `0.625rem`
- Container max width: `1400px`
- Standard page padding: `1.5rem` (`p-6`)

## Motion

- 150–250 ms transitions for interactive states.
- Respect `prefers-reduced-motion` (handled globally).
- Use `animate-fade-in` for content reveal, `animate-glow-pulse` for status indicators.

## Voice

PlayNexus speaks with a confident, helpful, and concise tone. Product copy favors action verbs ("Forge", "Validate", "Export") and avoids hype.

## Consistency checklist

- Dark mode is the default; light mode must remain fully readable.
- All UI primitives consume design tokens, never raw hex values.
- Exports always carry the generator footer comment.
