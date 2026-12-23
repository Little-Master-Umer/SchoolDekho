# Design System — SchoolDekho

SchoolDekho avoids generic software templates and standard blue/purple SaaS aesthetics. Its visual design is inspired by boutique editorial publications, architectural journals, and premium travel platforms.

---

## 1. Color Palette Tokens

```text
Deep Forest Green (Primary Brand)
├── forest-50:  #F2F7F4 (Subtle tint for pills & callouts)
├── forest-100: #E1EFE7 (Accent badge background)
├── forest-700: #2D7055 (Icon accents & secondary buttons)
├── forest-800: #1D4636 (Interactive button states)
├── forest-900: #183A2D (Primary brand background & headers)
└── forest-950: #0D221A (Header & footer dark canvas)

Warm Ivory (Canvas & Card Surfaces)
├── ivory-50:  #FDFCF9 (Primary card surface)
├── ivory-100: #FAF8F2 (Root application page canvas)
├── ivory-200: #F3EFE6 (Table headers & secondary backgrounds)
├── ivory-300: #EAE4D6 (Borders, dividers, and separators)
└── ivory-400: #D8CEBC (Muted borders)

Rich Charcoal (Typography — No Pure Black)
├── charcoal-950: #11120F (Primary display headings)
├── charcoal-900: #1A1C18 (Body text & table content)
├── charcoal-700: #393C36 (Secondary text & descriptive captions)
└── charcoal-500: #676A62 (Metadata labels & helper text)

Muted Brass / Amber (Refined Accent)
├── brass-300: #DABF6F (Subtle link & star highlights)
├── brass-400: #CCA646 (Action buttons & badges)
├── brass-500: #B88D2D (Pill borders & tag outlines)
└── brass-600: #9C7221 (Icon accents)
```

---

## 2. Typography Hierarchy

- **Editorial Headings**: `Playfair Display` (Serif, variable `--font-playfair`).
  - Hero Display: `text-4xl sm:text-6xl font-bold tracking-tight`
  - Section Titles: `text-2xl sm:text-3xl font-bold`
  - School Card Names: `text-lg font-bold font-serif`
- **Body & Controls**: `Plus Jakarta Sans` (Geometric Sans, variable `--font-plus-jakarta`).
  - High legibility across small sizes (10px - 14px) for fee tables, metadata badges, and form controls.

---

## 3. Borders, Radii & Shadows

- **Radii**:
  - Buttons & Inputs: `rounded-xl` (`0.75rem`)
  - Cards & Dossier Sections: `rounded-2xl` (`1.0rem`)
  - Hero containers & Mosaic Gallery: `rounded-3xl` (`1.5rem`)
- **Shadows**:
  - `shadow-subtle`: `0 1px 3px 0 rgba(26, 28, 24, 0.04)`
  - `shadow-card`: `0 4px 16px -2px rgba(26, 28, 24, 0.06)`
  - `shadow-hover`: `0 12px 28px -4px rgba(26, 28, 24, 0.10)`
  - `shadow-modal`: `0 24px 48px -12px rgba(13, 34, 26, 0.25)`

---

## 4. Reusable UI Components

- `SchoolCard`: Photographic card with hover zoom, favorite toggle, fee badge, and verified label.
- `PhotoMosaic`: 5-image balanced mosaic with responsive lightbox viewer.
- `FeeTable`: Tabular fee architecture with transparent breakdown.
- `FacilityGrid`: Categorized campus infrastructure with dedicated icons.
- `VisitBookingModal`: Campus tour concierge preview modal.
- `StatusTimeline`: Application lifecycle stepper and audit trail.
- `CorrectionBanner`: Auditor deficiency feedback and resubmission form.
- `DecisionModal`: Administrative decision modal with mandatory justification.
