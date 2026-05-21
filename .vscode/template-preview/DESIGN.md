---
name: Clinical Precision & Trust
colors:
  surface: '#031427'
  surface-dim: '#031427'
  surface-bright: '#2a3a4f'
  surface-container-lowest: '#000f21'
  surface-container-low: '#0b1c30'
  surface-container: '#102034'
  surface-container-high: '#1b2b3f'
  surface-container-highest: '#26364a'
  on-surface: '#d3e4fe'
  on-surface-variant: '#c6c6cd'
  inverse-surface: '#d3e4fe'
  inverse-on-surface: '#213145'
  outline: '#909097'
  outline-variant: '#45464d'
  surface-tint: '#bec6e0'
  primary: '#bec6e0'
  on-primary: '#283044'
  primary-container: '#0f172a'
  on-primary-container: '#798098'
  inverse-primary: '#565e74'
  secondary: '#5de6ff'
  on-secondary: '#00363e'
  secondary-container: '#00cbe6'
  on-secondary-container: '#00515d'
  tertiary: '#c4c7c9'
  on-tertiary: '#2d3133'
  tertiary-container: '#15181a'
  on-tertiary-container: '#7e8183'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#a2eeff'
  secondary-fixed-dim: '#2fd9f4'
  on-secondary-fixed: '#001f25'
  on-secondary-fixed-variant: '#004e5a'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#031427'
  on-background: '#d3e4fe'
  surface-variant: '#26364a'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-max: 1200px
  gutter: 24px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is anchored in the concept of "Clinical Precision." It aims to evoke a sense of professional reliability, calm assurance, and immediate clarity—essential for users navigating health-related concerns. 

The aesthetic follows a **Modern Corporate** approach with a high-contrast logic. By utilizing a deep midnight palette, we reduce eye strain and create a focused environment for symptom assessment. The style prioritizes information architecture over decorative elements, ensuring that the interface feels like a sophisticated medical instrument: precise, clean, and authoritative.

## Colors
The color palette is designed for maximum legibility and emotional stability. 
- **Primary (Midnight Blue):** Used for the core background and structural surfaces to establish a grounded, professional foundation.
- **Secondary (Cyan Accent):** Reserved for interactive elements, primary actions, and success states. Its high vibrancy against the dark background draws immediate attention to "Next" steps and confirmation points.
- **Surface & Text (High-Contrast White/Slate):** We use off-whites for primary text to prevent "haloing" while maintaining a high contrast ratio (7:1+) for accessibility.
- **Semantic Colors:** Critical alerts use a bright coral-red, while warnings use a warm amber, ensuring medical urgency is never missed.

## Typography
We utilize **Inter** across all levels of the design system to take advantage of its exceptional legibility in digital interfaces and its neutral, systematic tone. 

- **Headlines:** Use tighter letter-spacing and heavier weights to create a strong visual hierarchy.
- **Body Text:** Standardized at 16px (md) and 18px (lg) for comfortable reading of medical descriptions. Line heights are generous (1.5x) to ensure text-heavy symptom results remain approachable.
- **Labels:** Uppercase styling is used sparingly for section headers and status badges to provide a clear distinction from interactive body content.

## Layout & Spacing
This design system employs a **Fixed-Max Grid** strategy. On desktop, content is constrained to a 1200px container to maintain optimal line lengths for medical reading. 

- **Grid:** A 12-column system is used for dashboards, while a centered 8-column layout is preferred for the symptom checker flow to minimize peripheral distraction.
- **Rhythm:** An 8px linear scale governs all padding and margins. 
- **Mobile:** Margins shrink to 16px, and all multi-column layouts reflow to a single vertical stack. Interactive targets (buttons/inputs) maintain a minimum height of 48px to ensure accessibility for users who may have limited dexterity or are in a high-stress state.

## Elevation & Depth
Depth is communicated through **Tonal Layers** rather than heavy shadows. Since the background is midnight blue, we use slightly lighter shades of navy to indicate elevation.

- **Level 0 (Background):** Deepest navy.
- **Level 1 (Cards/Containers):** One shade lighter, used to group related symptoms or medical history.
- **Level 2 (Overlays/Modals):** Lighter still, with a subtle 1px border in a low-opacity cyan or slate to define boundaries.
- **Active State:** A subtle "Cyan Glow" (outer bloom) is used exclusively for the focused input field or the selected symptom chip, providing clear visual feedback in a dark environment.

## Shapes
The shape language balances the "hardness" of clinical data with the "softness" required for patient care. 

We utilize a **Rounded (Level 2)** approach. Components like cards and input fields use an 8px (0.5rem) radius. Buttons and progress indicators use a more pronounced 16px or full-pill radius to make them feel inviting and distinct from informational containers. This geometric consistency ensures the UI feels modern and approachable, avoiding the starkness of sharp corners.

## Components
- **Buttons:** Primary buttons are solid Cyan with dark text. Secondary buttons use a Cyan outline. All buttons feature a 200ms transition on hover with a slight scale-up effect.
- **Input Fields:** Large, clear hit areas with a dark-slate background. The border transitions from slate to Cyan when focused. Error states use a high-contrast coral border and helper text.
- **Status Badges:** Compact, pill-shaped markers with low-opacity background tints (e.g., a dark emerald background with bright emerald text for "Stable").
- **Symptom Chips:** Selectable units that turn from a neutral outline to a solid Cyan fill when toggled.
- **Progress Steppers:** A thin, persistent bar at the top of the symptom checker flow using a Cyan fill to indicate completion percentage.
- **Medical Icons:** Monolinear, 24px grid-based icons. Strokes should be consistent with the font weight of the accompanying labels to maintain visual harmony.