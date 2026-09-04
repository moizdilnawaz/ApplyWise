---
name: ApplyWise Architect
colors:
  surface: '#fcf8ff'
  surface-dim: '#dcd8e5'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f2ff'
  surface-container: '#f0ecf9'
  surface-container-high: '#eae6f4'
  surface-container-highest: '#e4e1ee'
  on-surface: '#1b1b24'
  on-surface-variant: '#464555'
  inverse-surface: '#302f39'
  inverse-on-surface: '#f3effc'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#1e00a9'
  on-primary: '#ffffff'
  primary-container: '#3525cd'
  on-primary-container: '#b1afff'
  inverse-primary: '#c3c0ff'
  secondary: '#575e70'
  on-secondary: '#ffffff'
  secondary-container: '#dbe2f8'
  on-secondary-container: '#5d6476'
  tertiary: '#621500'
  on-tertiary: '#ffffff'
  tertiary-container: '#892200'
  on-tertiary-container: '#ff9e82'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#dbe2f8'
  secondary-fixed-dim: '#bfc6db'
  on-secondary-fixed: '#141b2b'
  on-secondary-fixed-variant: '#404758'
  tertiary-fixed: '#ffdbd1'
  tertiary-fixed-dim: '#ffb5a0'
  on-tertiary-fixed: '#3b0900'
  on-tertiary-fixed-variant: '#872100'
  background: '#fcf8ff'
  on-background: '#1b1b24'
  surface-variant: '#e4e1ee'
  canvas-bg: '#edeeef'
  page-white: '#ffffff'
  ats-safe: '#006e4b'
  ats-warning: '#ba1a1a'
  preview-border: '#c7c4d8'
  indigo-accent: '#4f46e5'
typography:
  resume-name:
    fontFamily: Geist
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.04em
  resume-title:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
    letterSpacing: 0.02em
  resume-section:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  resume-body:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 16px
  resume-small:
    fontFamily: Inter
    fontSize: 9px
    fontWeight: '400'
    lineHeight: 12px
  ui-workspace-header:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  page-margin-x: 1.25in
  page-margin-y: 1in
  resume-gap-section: 24px
  resume-gap-entry: 12px
  workspace-padding: 48px
  toolbar-height: 64px
---

## Brand & Style

The design system is extended into the **ApplyWise Architect** style, a specialized mode designed for high-stakes document creation. It bridges the gap between a professional SaaS workspace and a high-end publishing tool. The aesthetic maintains the **High-Performance Minimalism** of the core product but introduces a "Paper-First" focus.

The design narrative for the resume engine is **Precise Craftsmanship**. The workspace should feel like a studio—clean, focused, and distraction-free. While the UI remains technical and engineering-inspired (using Geist), the "Canvas" area adopts a more traditional, tactile quality to represent the physical A4 page. 

**Key Stylistic Extensions:**
- **Studio Mode:** A high-contrast workspace where the UI (Indigo/Charcoal) frames a neutral gray background that makes the white resume page "pop."
- **Institutional Authority:** Text hierarchies on the resume itself transition from UI-neutral to document-authoritative, ensuring the final output feels substantial and worthy of executive review.
- **Verification-Led:** Introducing "ATS Safe" indicators that use the system's existing semantic logic but with a more technical, data-driven visual style.

## Colors

The resume template engine introduces specific tokens to handle the distinction between the application UI and the document content.

- **The Canvas:** Use `canvas-bg` (#edeeef) for the large workspace area behind the resume page. This provides enough contrast to see page edges without causing eye strain during long editing sessions.
- **ATS Status System:** 
    - **ATS Safe:** Use `#006e4b` (Tertiary/Green) for "Passed" status indicators and score badges.
    - **Incompatible:** Use `#ba1a1a` (Error/Red) for elements that may cause parsing issues (e.g., complex tables or floating graphics).
- **Template Previews:** For the template selection sidebar, use `preview-border` (#c7c4d8) to define card boundaries. Selected templates should use a 2px `indigo-accent` (#4f46e5) border.
- **Document Text:** On-page text should exclusively use the primary system charcoal (#191c1d) for maximum print legibility and contrast.

## Typography

Typography on the resume page is governed by strict document standards rather than UI standards. While the UI continues to use the existing `headline` and `body` tokens, the resume page utilizes the `resume-*` scale.

- **The Name (resume-name):** The visual anchor. Uses Geist for a modern, sharp professional identity.
- **Section Headings (resume-section):** Always capitalized with increased letter spacing to provide clear visual breaks in a dense document.
- **The Body (resume-body):** Sized at 11px to balance content density with readability. This is the "Standard" for professional resumes.
- **Small Text (resume-small):** Reserved for dates, locations, or secondary metadata (e.g., "Reference available on request").
- **ATS Safe Note:** For the document content, avoid weights lighter than 400 to ensure high-quality scanning by optical character recognition (OCR) software.

## Layout & Spacing

The workspace follows a **Centered-Canvas model**. The A4 document is centered within a fluid workspace that expands or contracts based on the viewport, while property panels remain fixed to the sides.

**Document Layout:**
- **Margins:** Standardize on 1-inch top/bottom and 1.25-inch left/right margins to ensure a professional "frame" for the content.
- **Vertical Rhythm:** Sections are separated by `24px` to prevent the document from feeling cluttered. Individual work entries (Job 1, Job 2) are separated by `12px`.

**Workspace UI:**
- **Toolbar:** A fixed `64px` header provides immediate access to "Download PDF," "ATS Check," and "Share."
- **Interaction Spacing:** Elements within the property sidebar use `16px` (md) padding for consistency with the main ApplyWise SaaS system.
- **Reflow:** On screens smaller than 1024px, the property panels collapse into a drawer to maximize the view of the document.

## Elevation & Depth

In the resume engine, elevation is used to distinguish the "Source" (the page) from the "Environment" (the workspace).

- **The Page Shadow:** The A4 page uses a custom **High-Diffusion Shadow** (0px 10px 30px rgba(0,0,0,0.08)) to make it appear as if it is floating slightly above the gray canvas. This mimics a physical document on a desk.
- **Floating Toolbars:** Contextual formatting bars (Bold, Italic, Link) that appear over the text use `Level 3 (Overlay)` elevation with a `1px` border of `outline-variant` (#c7c4d8) to separate them from the white document surface.
- **Panel Separation:** The editing panels on the left/right use **Tonal Layering** (Level 1 Surface) with a vertical 1px border. No shadows are used for the side panels to keep the focus on the centered document.

## Shapes

The resume engine adheres to the **Rounded (Level 2)** standard for its UI elements to maintain consistency with the premium SaaS branding.

- **The Page:** The resume page itself has a `0px` radius (Sharp) to reflect a standard physical document.
- **Template Thumbnails:** Use `8px` (0.5rem) radius to feel like modern interface components.
- **Status Pills:** "ATS Safe" badges use a **Pill-shape (3)** to clearly distinguish them from actionable buttons or document content.
- **Workspace Buttons:** Primary actions like "Finish & Download" use a `12px` (rounded-lg) radius to signal importance and approachability.

## Components

**Resume Canvas**
- **Page Container:** A white `#FFFFFF` div with a fixed aspect ratio (1:1.414 for A4). 
- **Active Section:** When a user clicks to edit a section (e.g., Experience), show a subtle `1px` dashed Indigo border with `4px` padding to indicate the editable area.

**ATS Safe Indicator**
- **Badge:** A pill-shaped component. Green background (10% tint) with a solid green checkmark icon and "ATS Safe" label in `label-sm`.
- **Warning Tooltip:** If an element is not ATS safe, use an Error-red icon that triggers a `Level 3` shadow tooltip explaining the fix.

**Template Sidebar**
- **Cards:** Display a mini-preview of the resume. Use a `1px` solid border that transitions from `#E5E7EB` to Indigo on hover.
- **Selection State:** Apply a blue checkmark icon in the top-right corner of the active template card.

**Editor Inputs**
- **Inline Editing:** Text inputs on the resume page should have no visible border or background until hovered or focused, creating a "What You See Is What You Get" (WYSIWYG) experience.
- **Panel Inputs:** Follow the standard SaaS style: 12px radius, `#F9FAFB` background, Indigo border on focus.

**Control Bar**
- A floating or pinned horizontal bar at the top of the canvas containing zoom controls, undo/redo, and page navigation. Use a semi-transparent glassmorphism effect (backdrop-blur: 8px) to feel lightweight.