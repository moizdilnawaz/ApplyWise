---
name: ApplyWise Premium SaaS
colors:
  surface: '#f8f9fa'
  surface-dim: '#d9dadb'
  surface-bright: '#f8f9fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f5'
  surface-container: '#edeeef'
  surface-container-high: '#e7e8e9'
  surface-container-highest: '#e1e3e4'
  on-surface: '#191c1d'
  on-surface-variant: '#464555'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f2'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#575e70'
  on-secondary: '#ffffff'
  secondary-container: '#d9dff5'
  on-secondary-container: '#5c6274'
  tertiary: '#005338'
  on-tertiary: '#ffffff'
  tertiary-container: '#006e4b'
  on-tertiary-container: '#67f4b7'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#dce2f7'
  secondary-fixed-dim: '#c0c6db'
  on-secondary-fixed: '#141b2b'
  on-secondary-fixed-variant: '#404758'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  container-max: 1280px
  gutter: 24px
  sidebar-width: 260px
  sidebar-collapsed: 72px
---

## Brand & Style

This design system is built on a foundation of **High-Performance Minimalism**. It targets professionals and high-growth teams who value speed, precision, and clarity. The aesthetic is inspired by the "Utility-as-Luxury" movement—where the interface recedes to let the user's data and AI insights take center stage.

The emotional response should be one of **calm authority and effortless intelligence**. By utilizing expansive whitespace, crisp borders, and a disciplined color application, the UI conveys the reliability of enterprise software with the fluidity of a modern developer tool. 

Key stylistic pillars include:
- **Optical Precision:** Every element is aligned to a strict grid to evoke a sense of engineered quality.
- **Contextual Elevation:** Visual depth is used sparingly to indicate active focus or temporary overlays.
- **Functional Sophistication:** Avoiding "fluff" like heavy gradients or skeuomorphism in favor of high-contrast typography and subtle motion.

## Colors

The palette is anchored by a high-contrast relationship between **Indigo (#4F46E5)** and **Deep Charcoal (#111827)**. 

- **Primary (Indigo):** Reserved for primary actions, active navigation states, and key AI-driven highlights. It should be used with restraint to maintain its impact.
- **Surface Strategy:** Use `#FFFFFF` for the primary content area (cards, main feed) and `#F9FAFB` for the background canvas and sidebars to create a subtle layered effect.
- **Semantic Feedback:** Positive, Warning, and Critical colors should follow a "Soft Fill" pattern—using a high-transparency version of the color for backgrounds and the full-saturation hex for icons and text to ensure AA accessibility.
- **Borders:** Use `#E5E7EB` for structural dividers. For interactive elements like input fields, darken the border to `#D1D5DB` on hover.

## Typography

This system utilizes a dual-font approach to balance technical precision with extreme readability.

- **Geist (Headlines & Labels):** Used for all UI chrome, headings, and data labels. Its monospaced-adjacent metrics provide a technical, "engineered" feel suitable for an AI-centric SaaS.
- **Inter (Body & Content):** Used for all long-form text and user input. It provides high legibility at small sizes and maintains a neutral, professional tone.

**Hierarchy Rules:**
- Use `display-lg` exclusively for dashboard marketing or empty states.
- `label-sm` should be used for category headers in sidebars or table headers, always in uppercase with slight letter spacing.
- Ensure all body text uses the `Deep Charcoal (#111827)` color to maintain high contrast against white backgrounds.

## Layout & Spacing

The layout follows a **Fixed-Fluid hybrid model**. Sidebars and navigation elements occupy fixed widths, while the main content area utilizes a fluid grid that caps at `1280px` to prevent line-lengths from becoming unreadable on ultra-wide monitors.

**Grid Philosophy:**
- **Standard Padding:** Use `lg (24px)` for main page margins and `md (16px)` for internal component padding.
- **The Sidebar:** Features a 260px width with a collapsed state of 72px. Transitions should be a snappy 200ms ease-out.
- **Vertical Rhythm:** Maintain consistent vertical spacing between sections using the `2xl (48px)` unit to ensure the "generous whitespace" requirement is met.
- **Mobile Adaption:** On mobile (<768px), margins reduce to `md (16px)` and the sidebar transforms into a bottom-sheet or a full-screen overlay.

## Elevation & Depth

To maintain a minimalist profile, elevation is communicated through **Tonal Layering** and **High-Diffusion Shadows**.

- **Level 0 (Canvas):** `#F9FAFB`. Used for the application background.
- **Level 1 (Surface):** `#FFFFFF` with a 1px border of `#E5E7EB`. Used for cards, white-space modules, and secondary navigation.
- **Level 2 (Interaction):** Used for hovered elements. Increase border contrast and apply a `Shadow-SM` (4px blur, 2% opacity black).
- **Level 3 (Overlays):** Used for Modals and Dropdowns. Use a `Shadow-LG` (24px blur, 8% opacity black) with no border, or a very faint `1px` border of `#E5E7EB`.

**AI Gradient Accent:** 
Use a subtle, linear gradient (e.g., `Indigo` to `Transparent`) with 5% opacity only on active AI processing states or "AI-Generated" card borders.

## Shapes

The shape language is "Modern-Geometric." While the base roundedness is 8px (0.5rem), larger containers like cards and main action buttons use a more pronounced curvature to feel approachable.

- **Small Components (Inputs, Small Buttons, Checkboxes):** Use `8px` radius.
- **Medium Components (Cards, Modals, Primary Buttons):** Use `12px` radius.
- **Large Components (Hero sections, Large Banners):** Use `16px` radius.
- **Badges/Chips:** Use a fully rounded (Pill) shape to distinguish them from interactive buttons.

## Components

**Buttons**
- **Primary:** Solid Indigo (#4F46E5) with White text. 12px radius. Subtle 1px inner-border (lighter indigo) to add "premium" depth.
- **Secondary:** White background, Gray-300 border, Charcoal text.
- **Ghost:** No background/border. Indigo text for actions, Charcoal for navigation.

**Sidebar**
- Background: `#F9FAFB` or `#FFFFFF` (preference for `#F9FAFB` to distinguish from main canvas).
- Active state: Indigo left-border (2px) and a light indigo background tint (5% opacity).
- Icons: 20px Lucide-style outline icons with 1.5px stroke width.

**Cards**
- Background: `#FFFFFF`.
- Border: `1px solid #E5E7EB`.
- Shadow: Soft, diffused drop shadow on hover only.
- Header: Include a `16px` bottom padding separator between header and content.

**Score System**
- **Excellent:** Green text, Green 10% tint background.
- **Needs Improvement:** Amber text, Amber 10% tint background.
- **Numerical Display:** Use `Geist` Medium for score numbers to emphasize the technical nature of the AI analysis.

**Input Fields**
- 12px radius, `#F9FAFB` background when inactive, turning `#FFFFFF` with an Indigo border on focus.
- Placeholder text: `#9CA3AF`.

**Badges**
- Compact, pill-shaped.
- Use `label-sm` typography.
- Status colors (Green, Amber, Red) should use a "dot" icon prefix for clarity.