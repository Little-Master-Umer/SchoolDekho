# Motion & Animation Guidelines — SchoolDekho

SchoolDekho uses **Framer Motion** (`framer-motion`) and CSS transitions for purposeful, restrained interface animation. Motion communicates state transitions and guides parental attention without causing visual fatigue.

---

## 1. Motion Principles

1. **Subtle & Restrained**: Animations must feel natural and physical. Durations stay between `200ms` and `400ms`.
2. **State-Communicative**: Animations emphasize actions taken (e.g. favorite heart fill, modal scale entrance, stepper progress).
3. **Never Obstruct Usability**: Buttons and controls must remain immediately clickable without waiting for animation sequences to complete.

---

## 2. Implemented Motion Patterns

### Hero Headline & Search Entrance (`HeroSearch.tsx`)
- Staggered vertical entrance (`y: 15 -> y: 0`, `opacity: 0 -> 1`).
- Easing: `easeOut`, duration: `0.5s` to `0.6s`.

### School Card Hover & Entrance (`SchoolCard.tsx`)
- Card entrance: `initial={{ opacity: 0, y: 16 }}`, `animate={{ opacity: 1, y: 0 }}`.
- Image zoom on card hover: CSS `group-hover:scale-105 duration-700 ease-out`.
- Favorite heart toggle: Instant scale bounce (`hover:scale-110`).

### Modal & Lightbox Transitions (`VisitBookingModal.tsx`, `DecisionModal.tsx`, `PhotoMosaic.tsx`)
- Modal backdrop: Fade in with backdrop blur (`backdrop-blur-sm`).
- Modal dialog: `initial={{ opacity: 0, scale: 0.95, y: 15 }}`, `animate={{ opacity: 1, scale: 1, y: 0 }}`, duration: `250ms`.

---

## 3. Reduced Motion Accessibility (`prefers-reduced-motion`)

The design system respects users with vestibular sensitivities:
- CSS animations include `@media (prefers-reduced-motion: reduce)` fallbacks in `globals.css`.
- Transform scaling and parallax effects are disabled when reduced motion is requested by the operating system.
