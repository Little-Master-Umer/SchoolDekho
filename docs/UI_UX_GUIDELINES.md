# UI/UX Design Guidelines — SchoolDekho

SchoolDekho is designed for parents making significant educational and financial commitments for their children. The user interface prioritizes clarity, authenticity, calm visual pacing, and intentional typography over flashy marketing animations or cluttered dashboards.

---

## 1. Core UX Principles

1. **Editorial Photographic Primacy**: School photography must lead the narrative. Cards and profiles feature genuine, high-resolution architectural and classroom imagery with consistent aspect ratios (`16:10` for cards, `21:9` for galleries).
2. **Transparent Financial Disclosure**: Fee schedules are never concealed behind "Inquire for fees" lead-generation walls. Annual tuition, one-time admission charges, and billing cycles are disclosed directly.
3. **Merit-Based Discovery**: No sponsored banner placements or pay-to-rank school advertisements. Search results reflect user filter criteria and institutional accreditation.
4. **Calm Visual Rhythm**: Generous whitespace, intentional section dividers (`border-ivory-300`), warm canvas backgrounds (`#FAF8F2`), and charcoal typography (`#1A1C18`) create a serene reading experience.

---

## 2. Responsive Layout Behavior

- **Mobile (< 768px)**:
  - Header collapses into clean brand emblem and hamburger menu.
  - Search bar stacks vertically with full-width action buttons.
  - Sidebar filters transition into a slide-over drawer triggered by a sticky button with an active filter badge.
  - Mosaic gallery highlights the primary campus image with a "View all photos" button.
- **Tablet (768px - 1024px)**:
  - 2-column school card grid.
  - 4-photo gallery layout.
- **Desktop (> 1024px)**:
  - 3-column school card grid.
  - Persistent sticky filter sidebar on `/schools`.
  - 5-image mosaic layout on `/schools/[slug]`.
  - Sticky right action card for visit booking on school profile pages.

---

## 3. Form Ergonomics & Feedback

- Forms use multi-step progressive disclosure (e.g. 5 steps in `/school/register`) with step indicators.
- Live client-side validation errors appear beneath invalid fields with clear corrective advice.
- Consequential administrative actions (Approvals, Rejections, Suspensions) require explicit confirmation gates to prevent accidental state changes.
