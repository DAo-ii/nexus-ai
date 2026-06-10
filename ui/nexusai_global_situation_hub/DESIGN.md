---
name: NexusAI Global Situation Hub
colors:
  surface: '#111417'
  surface-dim: '#111417'
  surface-bright: '#37393d'
  surface-container-lowest: '#0c0e12'
  surface-container-low: '#191c1f'
  surface-container: '#1d2023'
  surface-container-high: '#282a2e'
  surface-container-highest: '#323539'
  on-surface: '#e1e2e7'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#e1e2e7'
  inverse-on-surface: '#2e3134'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#ddb7ff'
  on-secondary: '#490080'
  secondary-container: '#6f00be'
  on-secondary-container: '#d6a9ff'
  tertiary: '#ffb783'
  on-tertiary: '#4f2500'
  tertiary-container: '#d97721'
  on-tertiary-container: '#452000'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#f0dbff'
  secondary-fixed-dim: '#ddb7ff'
  on-secondary-fixed: '#2c0051'
  on-secondary-fixed-variant: '#6900b3'
  tertiary-fixed: '#ffdcc5'
  tertiary-fixed-dim: '#ffb783'
  on-tertiary-fixed: '#301400'
  on-tertiary-fixed-variant: '#703700'
  background: '#111417'
  on-background: '#e1e2e7'
  surface-variant: '#323539'
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Sora
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-md:
    fontFamily: JetBrains Mono
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  data-lg:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: -0.01em
  label-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1440px
  gutter: 1.5rem
  margin-desktop: 2rem
  margin-mobile: 1rem
  unit: 4px
---

## Brand & Style
The design system embodies a high-tech, futuristic authority focused on global intelligence and economic forecasting. The visual direction is **Dark Glassmorphism**, designed to evoke the feeling of a sophisticated command center. The interface prioritizes depth, transparency, and luminous accents to guide the user through complex data sets.

The target audience consists of global analysts, economists, and decision-makers who require a professional yet cutting-edge environment. The UI should feel like a high-end digital lens—crystalline, precise, and immersive. Elements utilize backdrop blurs and subtle borders to maintain legibility against deep, atmospheric backgrounds.

## Colors
The palette is rooted in the deep void of **#05070A (Deep Space Blue)**. This base is enriched by secondary radial gradients of muted purple to provide a sense of infinite depth. 

- **Primary & Secondary:** Indigo and Purple are used for data highlights and interactive states.
- **Surface:** Components utilize semi-transparent white (5-10% opacity) to create the "glass" effect.
- **Functional:** Status indicators use high-vibrancy neon Green and Red to ensure immediate cognitive recognition of economic shifts.
- **Accents:** A cyan-leaning Blue is used for "glow" effects on progress bars and active focus states.

## Typography
The typographic system uses a tri-font approach to balance technical precision with modern aesthetics. 

1. **Sora** handles headlines and display numbers, providing a geometric, futuristic feel.
2. **JetBrains Mono** is the workhorse for financial data, coordinates, and technical readouts, ensuring every character is distinct and aligned.
3. **Hanken Grotesk** is used for UI labels and metadata, offering a clean, professional touch that stabilizes the more expressive fonts.

Letter spacing is tightened for large headlines to maintain a "dense" authoritative look, while labels are tracked out for maximum legibility at small sizes.

## Layout & Spacing
The layout follows a **Fluid Grid** model with a 12-column structure for desktop. To maintain the "Situation Room" feel, the interface uses an expansive edge-to-edge approach with controlled internal margins.

- **Desktop:** 12 columns, 24px gutters, 32px page margins.
- **Tablet:** 8 columns, 16px gutters, 24px page margins.
- **Mobile:** 4 columns, 16px gutters, 16px page margins.

Spacing follows a 4px base unit. Components should use generous internal padding (typically 24px or 32px) to allow the glass backdrop-blur enough surface area to be visually effective.

## Elevation & Depth
Depth is not achieved through traditional drop shadows but through **Layered Translucency** and **Rim Lighting**.

1. **Base Level:** Deep Space Blue background (#05070A).
2. **Mid Level (Panels):** `bg-white/5` with a `backdrop-blur-md`. This layer uses a subtle `border-white/10` to define its edges.
3. **High Level (Popovers/Tooltips):** `bg-white/10` with `backdrop-blur-lg`. A thin `border-white/20` provides a "shimmer" effect on the edges, simulating light catching on glass.

Interactive elements use a "Shadow Glow" — a soft, outer-glow using the primary or accent color with low opacity (0.15) to indicate focus or activity without breaking the dark aesthetic.

## Shapes
The shape language is **Rounded**, utilizing a 0.5rem (8px) base radius. This strikes a balance between the precision of hard-edged tech and the approachable nature of modern SaaS. 

Larger containers (Glass Cards) should use `rounded-xl` (24px) to emphasize the "soft glass" look, while smaller interactive elements like buttons and input fields stay at the base 8px for a tighter, more functional appearance.

## Components
- **Glass Cards:** The primary container. Must feature `backdrop-filter: blur(12px)`, a 1px border (`border-white/10`), and a slight linear gradient from top-left (`white/5`) to bottom-right (`transparent`).
- **Glowing Progress Bars:** Track color is `white/5`. The fill uses a linear gradient (Primary to Secondary) with a CSS `box-shadow` glow of 8px in the fill color.
- **Buttons:**
    - *Primary:* Solid Primary color with a subtle inner-white-glow at the top edge.
    - *Ghost:* No background, `border-white/20`, text-white. Becomes `white/10` on hover.
- **Inputs:** Darker than the card background (`bg-black/20`), focused states should transition the border from `white/10` to `primary/50` with a subtle outer glow.
- **Data Tables:** Row separators are `border-white/5`. Header text uses the **label-sm** style with `text-white/50`.
- **Status Icons (Lucide):** Use a 1.5px stroke width. Status-critical icons should have a "pulse" animation or a drop-shadow glow in their respective color (Green/Red).
- **Situation Badges:** Small chips for "High Volatility" or "Stable" using `bg-color/20` and `text-color` with no border.