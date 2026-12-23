# Project Structure — SchoolDekho

SchoolDekho organizes code into a feature-aware, modular structure aligned with Next.js App Router conventions.

```text
d:\schooldekho\School app\
├── app/                               # Next.js App Router root
│   ├── actions/                       # Next.js Server Actions
│   │   └── applicationActions.ts      # Server-side mutation handlers
│   ├── admin/                         # Module C: Administrator workspace
│   │   └── applications/
│   │       ├── page.tsx               # Review queue dashboard
│   │       └── [id]/page.tsx          # Detailed application audit dossier
│   ├── api/                           # Route handlers
│   │   └── documents/upload/route.ts  # Private local certificate upload endpoint
│   ├── school/                        # Module C: Institutional representative portal
│   │   ├── application/page.tsx       # Representative status dashboard & resubmissions
│   │   └── register/page.tsx          # 5-step onboarding wizard
│   ├── schools/                       # Module A & B: Public discovery & dossiers
│   │   ├── loading.tsx                # Catalog skeleton state
│   │   ├── error.tsx                  # Catalog error recovery boundary
│   │   ├── page.tsx                   # Multi-attribute catalog directory
│   │   └── [slug]/                    # Dynamic school detail page
│   │       ├── loading.tsx            # Dossier skeleton state
│   │       ├── not-found.tsx          # Unapproved / missing school 404 page
│   │       └── page.tsx               # Dynamic school profile page
│   ├── globals.css                    # Tailwind CSS directives & color tokens
│   ├── layout.tsx                     # Root HTML layout with typography & providers
│   └── page.tsx                       # Module A: Editorial landing page
├── components/                        # UI presentation components
│   ├── admin/                         # Admin review components
│   │   ├── ApplicationDossierView.tsx # Dossier inspector & audit trail
│   │   ├── ApplicationQueueTable.tsx  # Filterable review queue table
│   │   └── DecisionModal.tsx          # Review decision modal with mandatory justification
│   ├── application/                   # School onboarding components
│   │   ├── CorrectionBanner.tsx       # Deficiency feedback & resubmission form
│   │   ├── MultiStepApplicationForm.tsx # 5-step progressive registration wizard
│   │   └── StatusTimeline.tsx         # Visual status stepper & history
│   ├── discovery/                     # Public search & discovery components
│   │   ├── HeroSearch.tsx             # Animated hero search bar
│   │   ├── SchoolCard.tsx             # Photographic school card with favorites
│   │   └── SchoolCatalog.tsx          # Interactive catalog filter sidebar & results
│   ├── layout/                        # Navigation & persistent chrome
│   │   ├── DemoRoleBar.tsx            # Sticky persona switcher banner
│   │   ├── DemoRoleContext.tsx        # React context for demo user & favorites
│   │   ├── Footer.tsx                 # Site footer with compliance notes
│   │   └── Navbar.tsx                 # Header navigation & brand emblem
│   └── profile/                       # School profile components
│       ├── FacilityGrid.tsx           # Categorized campus amenities
│       ├── FeeTable.tsx               # Transparent fee breakdown table
│       ├── PhotoMosaic.tsx            # 5-image mosaic with lightbox modal
│       ├── SchoolProfileView.tsx      # School dossier container
│       └── VisitBookingModal.tsx      # Campus tour scheduling concierge modal
├── docs/                              # Comprehensive documentation library (34 guides)
├── lib/                               # Core shared business logic
│   ├── auth/                          # Authentication & demo personas
│   │   └── demo-auth.ts               # Demo users (Parent, Rep, Admin)
│   ├── prisma.ts                      # Centralized Prisma Client singleton
│   ├── repositories/                  # Typed data access layer
│   │   ├── adminRepository.ts         # Metrics, queue queries, decision executions
│   │   ├── applicationRepository.ts   # Application creation, resubmission, rep queries
│   │   └── schoolRepository.ts        # Public catalog queries & detail page lookups
│   ├── utils.ts                       # Formatters (PKR / Rs., en-PK dates, class names)
│   └── validation/                    # Zod schemas
│       └── school.ts                  # Schemas for search, applications, decisions
├── prisma/                            # Database definitions
│   ├── dev.db                         # Local SQLite database file
│   ├── schema.prisma                  # 11 relational Prisma models
│   └── seed.ts                        # Seed script for realistic institutions
├── types/                             # TypeScript declaration files
│   └── global.d.ts                    # Lucide React type definitions
├── AGENTS.md                          # Mandatory instructions for engineers & AI agents
├── CHANGELOG.md                       # Release notes and version history
├── CONTRIBUTING.md                    # Contribution guidelines and coding rules
├── package.json                       # Package dependencies and npm scripts
├── postcss.config.mjs                 # PostCSS configuration
├── README.md                          # Repository entry point
├── tailwind.config.ts                 # Tailwind configuration and custom tokens
└── tsconfig.json                      # Strict TypeScript compiler options
```
