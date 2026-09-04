---
name: ApplyWise Premium OS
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
  tertiary: '#004d70'
  on-tertiary: '#ffffff'
  tertiary-container: '#006693'
  on-tertiary-container: '#b8e0ff'
  error: '#ef4444'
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
  tertiary-fixed: '#c9e6ff'
  tertiary-fixed-dim: '#89ceff'
  on-tertiary-fixed: '#001e2f'
  on-tertiary-fixed-variant: '#004c6e'
  background: '#f8f9fa'
  on-background: '#191c1d'
  surface-variant: '#e1e3e4'
  tier-pro: '#4f46e5'
  tier-pro-plus: '#8b5cf6'
  success: '#10b981'
  warning: '#f59e0b'
  ai-glow: rgba(79, 70, 229, 0.05)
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
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  sidebar-desktop: 260px
  sidebar-collapsed: 72px
  max-content: 1280px
---

## Brand & Style
The brand personality is **Elite, Automated, and Commanding**. As an "AI Job Application OS," it moves beyond simple SaaS utility into a high-performance orchestration tool. The target audience consists of ambitious professionals who demand technical excellence and a competitive edge.

The design style is a blend of **Minimalism** and **Modern Corporate**, utilizing a "Digital Command Center" aesthetic. It prioritizes data density without clutter, using sharp Geist typography and a disciplined Indigo palette to evoke the feeling of a high-end developer tool adapted for career management. The UI should feel like a premium concierge—silent, efficient, and always three steps ahead.

**Core Tenets:**
- **Surgical Precision:** Every pixel serves a purpose; decorative elements are replaced by functional data visualizations.
- **Velocity:** The UI feels fast through the use of high-contrast interactions and snappy, purposeful transitions.
- **AI-Native:** Subtle motion and "processing" states remind the user of the intelligent engine running beneath the surface.

## Colors
The color strategy reinforces the "OS" feel by using a high-contrast foundation. 

- **Primary (Indigo #4F46E5):** The engine color. Used for primary calls-to-action and active progress indicators.
- **Secondary (Deep Charcoal #111827):** Used for primary text and high-level navigation to provide a grounded, authoritative feel.
- **Pricing Tiers:** 
  - **Pro:** Utilizes the Primary Indigo.
  - **Pro+:** Distinguished by a vibrant Violet (#8B5CF6) to signal a "supercharged" tier.
- **System States:**
  - **Success:** Emerald green for completed applications and successful AI generations.
  - **Error/Critical:** Vibrant red for missing requirements or failed syncs.
  - **Onboarding/Progress:** A subtle Indigo track with a high-saturation lead-in to visualize momentum.

## Typography
The typography system balances the technical aesthetic of **Geist** with the universal readability of **Inter**.

- **Geist** is the structural typeface. Use it for all headers, buttons, data points, and navigation items. The slightly condensed, technical nature of the glyphs reinforces the "Job AI" performance aspect.
- **Inter** handles the heavy lifting. All user-generated content, job descriptions, and long-form AI insights should use Inter to ensure maximum focus and reduced eye strain during long sessions.
- **Data Emphasis:** For numerical scores (e.g., Match Rate), use Geist Medium. For "Terminal" style logs or code snippets within the AI tool, use a monospaced variant of Geist if available.

## Layout & Spacing
The system utilizes a **Fixed-Fluid hybrid grid** designed for a complex dashboard environment.

- **The Workbench:** The main content area is fluid up to `1280px`. Beyond this, content centers with generous margins to maintain a readable 1-column or 2-column layout.
- **Sidebar Navigation:** A constant 260px presence on desktop. It serves as the "Primary Control" and should always feel locked to the viewport.
- **The 8px Rhythm:** All internal component spacing (padding/margins) must be multiples of 8px. Use `lg (24px)` for outer container padding and `md (16px)` for inner component segments.
- **Breakpoints:**
  - **Desktop (1024px+):** Full sidebar, multi-column cards.
  - **Tablet (768px - 1023px):** Collapsed sidebar (72px), single-column stacked data.
  - **Mobile (<768px):** Hidden sidebar (hamburger menu), 16px horizontal page margins.

## Elevation & Depth
Elevation is defined by **Tonal Stacking** rather than heavy shadows.

- **Level 0 (Canvas):** `#F9FAFB`. The base floor of the application.
- **Level 1 (Modules):** `#FFFFFF`. Used for cards and primary content blocks. These feature a `1px solid #E5E7EB` border.
- **Level 2 (Active/Hover):** When a card or item is interactive, apply a very soft shadow: `0 4px 12px rgba(0,0,0,0.03)` and darken the border to `#D1D5DB`.
- **Level 3 (Command Overlays):** Modals, dropdowns, and AI floating panels. Use a high-diffusion shadow: `0 20px 40px rgba(0,0,0,0.08)` with a background blur (12px) if the element is semi-transparent.
- **AI Processing State:** Elements currently being analyzed by AI should feature a subtle `1px` inner-glow using the `ai-glow` variable or a pulsing Indigo-to-transparent border animation.

## Shapes
The "Round Eight" geometry ensures the system feels modern and approachable while maintaining a professional structure.

- **Base (8px):** Standard for inputs, small action buttons, and checkboxes.
- **Container (12px):** Standard for cards, modals, and primary dashboard widgets.
- **Large (16px):** Reserved for hero banners or large marketing-oriented onboarding cards.
- **Pill:** Exclusively for status badges (e.g., "Applied", "Interviewing") and Pricing Tier tags. This distinction prevents badges from being mistaken for clickable buttons.

## Components

**Buttons**
- **Primary (Indigo):** Solid `#4F46E5`. On hover, darken to a deeper indigo. On click, a subtle inward scale (98%).
- **Secondary:** White background with a `#D1D5DB` border. For destructive actions, use a red ghost variant.

**Onboarding & Progress**
- **Progress Trackers:** Use a 4px height bar. The track is `#E5E7EB`, the fill is a gradient from `#4F46E5` to `#818CF8`.
- **Step Indicators:** Use Geist Medium for numbers. Completed steps should transition from a number to a success-check icon.

**Pricing Cards (Pro vs Pro+)**
- **Pro:** Clean white background, Indigo primary button, standard typography.
- **Pro+:** Subtle Indigo-to-White top border (2px). Use the "Pro+" label in a Violet pill badge. Feature "AI-First" items with a small spark icon prefix.

**States (Loading/Success/Error)**
- **Loading:** Use a skeleton pulse pattern (`#F3F4F6` to `#E5E7EB`). For AI generation, use a shimmering gradient effect.
- **Input Fields:** Inactive: `#F9FAFB` bg. Focus: `#FFFFFF` bg with a 2px Indigo border and a soft indigo outer-glow.
- **Success/Error Toasts:** Keep these compact and floating at the top-center. Use high-saturation background icons with low-saturation, high-transparency backgrounds of the same hue.

**List Items**
- Use `16px` padding. Separated by `1px` dividers. On hover, apply the `Level 0 (Canvas)` background color to indicate interactivity.