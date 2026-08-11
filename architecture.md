# RepX — Architecture Document

> V1: Workout Tracking Application

---

## 1. Repository Status

The repository is **empty** — no existing code, framework, or configuration files. This is a greenfield project.

---

## 2. Technology Stack

### Frontend + Backend: **Next.js 15 (App Router)**

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Framework** | Next.js 15 (App Router) | Full-stack React framework. Server Components for data fetching, Server Actions for mutations, API routes for mobile-readiness. Single deployable unit. |
| **Language** | TypeScript | Type safety across the entire stack. Catches bugs at compile time. Essential for a production app. |
| **Database** | PostgreSQL (via Supabase or local) | Relational data model fits workout tracking perfectly. Strong integrity constraints. Battle-tested at scale. |
| **ORM** | Prisma | Type-safe database access, auto-generated types, excellent migration system, schema-first design. |
| **Auth** | NextAuth.js v5 (Auth.js) | Credential-based auth with bcrypt. Extensible to OAuth later. Session management built-in. |
| **Styling** | Vanilla CSS (CSS Modules + Custom Properties) | Maximum control, zero runtime cost, no build-tool lock-in. Design token system via CSS custom properties. |
| **Validation** | Zod | Runtime validation for API inputs, form data, and Server Actions. Generates TypeScript types. |
| **Charts** | Recharts | React-native charting library for progress visualization. Lightweight and responsive. |
| **Testing** | Vitest + Playwright | Unit/integration tests with Vitest, E2E tests with Playwright. |
| **Package Manager** | npm | Standard, reliable, no additional tooling. |

### Why Not...

| Alternative | Why Not |
|------------|---------|
| Separate SPA + API | Unnecessary complexity for V1. Next.js gives us both in one codebase with type sharing. |
| MongoDB | Workout data is highly relational (users → programs → workouts → sets). SQL is the right model. |
| Tailwind CSS | User did not request it. Vanilla CSS with a design token system gives full control and zero dependencies. |
| tRPC | Adds complexity. Server Actions + API routes cover our needs. Can add later if needed. |
| Microservices | Explicitly prohibited. Modular monolith is correct for V1. |

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    Next.js App                       │
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   App Router  │  │ Server       │  │ API       │ │
│  │   (Pages)     │  │ Actions      │  │ Routes    │ │
│  │              │  │ (Mutations)  │  │ (REST)    │ │
│  └──────┬───────┘  └──────┬───────┘  └─────┬─────┘ │
│         │                 │                │       │
│  ┌──────┴─────────────────┴────────────────┴─────┐ │
│  │              Service Layer                     │ │
│  │   (Business logic, calculations, validation)   │ │
│  └──────────────────────┬────────────────────────┘ │
│                         │                          │
│  ┌──────────────────────┴────────────────────────┐ │
│  │              Prisma ORM                        │ │
│  │   (Data access, type-safe queries)             │ │
│  └──────────────────────┬────────────────────────┘ │
│                         │                          │
└─────────────────────────┼──────────────────────────┘
                          │
                ┌─────────┴─────────┐
                │    PostgreSQL     │
                │    Database       │
                └───────────────────┘
```

### Layered Architecture

1. **Presentation Layer** — React components (Server + Client), pages, layouts
2. **Action Layer** — Server Actions for form submissions and mutations
3. **API Layer** — REST API routes (for future mobile app compatibility)
4. **Service Layer** — Pure business logic (calculations, PR detection, progressive overload recommendations)
5. **Data Access Layer** — Prisma client, queries, transactions

Each layer only talks to the layer below it. Business logic lives in the service layer, not in components or API routes.

---

## 4. Database Schema

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ WORKOUT_PROGRAM : has
    WORKOUT_PROGRAM ||--o{ PROGRAM_DAY : contains
    PROGRAM_DAY ||--o{ PROGRAM_EXERCISE : contains
    EXERCISE_LIBRARY ||--o{ PROGRAM_EXERCISE : references
    USER ||--o{ WORKOUT_SESSION : logs
    WORKOUT_SESSION ||--o{ EXERCISE_LOG : contains
    EXERCISE_LOG ||--o{ SET_LOG : contains
    USER ||--o{ PERSONAL_RECORD : achieves
    EXERCISE_LIBRARY ||--o{ PERSONAL_RECORD : references

    USER {
        uuid id PK
        string email UK
        string password_hash
        string name
        string timezone
        datetime created_at
        datetime updated_at
    }

    EXERCISE_LIBRARY {
        uuid id PK
        string name UK
        string primary_muscle
        string secondary_muscles
        string category
        boolean is_compound
        string equipment
        datetime created_at
    }

    WORKOUT_PROGRAM {
        uuid id PK
        uuid user_id FK
        string name
        string description
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    PROGRAM_DAY {
        uuid id PK
        uuid program_id FK
        int day_of_week
        string name
        string emphasis
        boolean is_rest_day
        int sort_order
    }

    PROGRAM_EXERCISE {
        uuid id PK
        uuid program_day_id FK
        uuid exercise_id FK
        int target_sets
        int target_reps_min
        int target_reps_max
        int rest_seconds
        int sort_order
    }

    WORKOUT_SESSION {
        uuid id PK
        uuid user_id FK
        uuid program_day_id FK
        datetime started_at
        datetime completed_at
        int duration_seconds
        string notes
        string status
    }

    EXERCISE_LOG {
        uuid id PK
        uuid session_id FK
        uuid exercise_id FK
        uuid program_exercise_id FK
        float weight_kg
        int rir
        string notes
        int sort_order
    }

    SET_LOG {
        uuid id PK
        uuid exercise_log_id FK
        int set_number
        int reps
        float weight_kg
        int rir
        boolean is_warmup
    }

    PERSONAL_RECORD {
        uuid id PK
        uuid user_id FK
        uuid exercise_id FK
        string record_type
        float value
        datetime achieved_at
        uuid session_id FK
    }
```

### Schema Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Separate `EXERCISE_LIBRARY`** | Global exercise catalog. Users reference it; don't duplicate exercise metadata. |
| **`SET_LOG` as child of `EXERCISE_LOG`** | Each set is its own row. Supports variable set counts (2, 3, 4 sets). Clean aggregation. |
| **`weight_kg` on both `EXERCISE_LOG` and `SET_LOG`** | `EXERCISE_LOG.weight_kg` is the primary weight for the exercise. `SET_LOG.weight_kg` allows per-set weight variation (e.g., drop sets). Defaults to parent if null. |
| **`PERSONAL_RECORD` as separate table** | Efficient PR lookups without scanning all workout history. Updated via triggers/service logic. |
| **`PROGRAM_DAY.day_of_week`** | 0=Monday through 6=Sunday. Maps to the weekly schedule. |
| **`status` on `WORKOUT_SESSION`** | Values: `in_progress`, `completed`, `skipped`. Tracks session lifecycle. |
| **`record_type` on `PERSONAL_RECORD`** | Values: `best_weight`, `best_reps`, `best_volume`, `estimated_1rm`. One row per record type per exercise. |

---

## 5. Folder Structure

```
repx/
├── prisma/
│   ├── schema.prisma              # Database schema
│   ├── migrations/                # Auto-generated migrations
│   └── seed.ts                    # Seed data (exercise library + default program)
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── (auth)/                # Auth route group (no layout shell)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (app)/                 # Main app route group (with app shell)
│   │   │   ├── layout.tsx         # App shell (nav, sidebar)
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── schedule/
│   │   │   │   └── page.tsx       # Weekly schedule
│   │   │   ├── workout/
│   │   │   │   ├── [sessionId]/
│   │   │   │   │   └── page.tsx   # Active workout logging
│   │   │   │   └── page.tsx       # Today's workout / start
│   │   │   ├── history/
│   │   │   │   ├── [sessionId]/
│   │   │   │   │   └── page.tsx   # Past workout detail
│   │   │   │   └── page.tsx       # Workout history list
│   │   │   ├── progress/
│   │   │   │   └── page.tsx       # Charts + stats
│   │   │   ├── records/
│   │   │   │   └── page.tsx       # Personal records
│   │   │   └── settings/
│   │   │       └── page.tsx       # Profile + settings
│   │   │
│   │   ├── api/                   # REST API routes
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts
│   │   │   ├── workouts/
│   │   │   │   └── route.ts
│   │   │   ├── exercises/
│   │   │   │   └── route.ts
│   │   │   └── records/
│   │   │       └── route.ts
│   │   │
│   │   ├── layout.tsx             # Root layout
│   │   ├── globals.css            # Design tokens + global styles
│   │   └── not-found.tsx
│   │
│   ├── components/                # React components
│   │   ├── ui/                    # Primitive UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Skeleton.tsx
│   │   ├── workout/               # Workout-specific components
│   │   │   ├── SetLogger.tsx
│   │   │   ├── ExerciseCard.tsx
│   │   │   ├── WorkoutTimer.tsx
│   │   │   └── ProgressIndicator.tsx
│   │   ├── dashboard/             # Dashboard components
│   │   │   ├── TodayWorkout.tsx
│   │   │   ├── WeeklySchedule.tsx
│   │   │   ├── RecentPRs.tsx
│   │   │   └── StreakCounter.tsx
│   │   └── charts/                # Chart components
│   │       ├── VolumeChart.tsx
│   │       ├── StrengthChart.tsx
│   │       └── PRTimeline.tsx
│   │
│   ├── lib/                       # Shared utilities
│   │   ├── prisma.ts              # Prisma client singleton
│   │   ├── auth.ts                # Auth.js configuration
│   │   ├── validations.ts         # Zod schemas
│   │   └── utils.ts               # General utilities
│   │
│   ├── services/                  # Business logic layer
│   │   ├── workout.service.ts     # Workout CRUD + session management
│   │   ├── exercise.service.ts    # Exercise log management
│   │   ├── progress.service.ts    # Calculations (volume, total reps)
│   │   ├── pr.service.ts          # PR detection + 1RM estimation
│   │   ├── overload.service.ts    # Progressive overload recommendations
│   │   └── program.service.ts     # Program + schedule management
│   │
│   ├── actions/                   # Server Actions
│   │   ├── workout.actions.ts
│   │   ├── exercise.actions.ts
│   │   ├── auth.actions.ts
│   │   └── settings.actions.ts
│   │
│   └── types/                     # TypeScript types
│       ├── workout.ts
│       ├── exercise.ts
│       ├── program.ts
│       └── index.ts
│
├── public/                        # Static assets
│   └── icons/
│
├── tests/                         # Test files
│   ├── unit/
│   │   ├── services/
│   │   └── utils/
│   ├── integration/
│   └── e2e/
│
├── .env.example                   # Environment variables template
├── .env.local                     # Local environment (gitignored)
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── package.json
├── vitest.config.ts
├── playwright.config.ts
└── README.md
```

---

## 6. Authentication Strategy

### Approach: NextAuth.js v5 with Credentials Provider

| Aspect | Implementation |
|--------|---------------|
| **Provider** | Email + password (bcrypt hashed) |
| **Session** | JWT-based (stateless, no session table needed) |
| **Middleware** | Next.js middleware protects `/(app)` routes |
| **Registration** | Server Action → validate → hash password → create user |
| **Login** | Credentials provider → verify hash → issue JWT |
| **Future** | Can add Google/Apple OAuth without schema changes |

### Security Measures

- Passwords hashed with bcrypt (12 rounds)
- JWT with HttpOnly cookies
- CSRF protection (built into NextAuth)
- Rate limiting on auth endpoints
- Input validation on all forms

---

## 7. API Structure

### Server Actions (Primary — used by the web app)

| Action | Purpose |
|--------|---------|
| `startWorkout(dayId)` | Create a new workout session |
| `logSet(exerciseLogId, setNumber, reps, weight, rir)` | Log a single set |
| `completeWorkout(sessionId, notes)` | Finish a session |
| `updateExerciseNotes(exerciseLogId, notes)` | Add notes to an exercise |

### REST API Routes (Secondary — for future mobile app)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/workouts` | GET | List user's workout sessions |
| `/api/workouts` | POST | Start a new workout |
| `/api/workouts/[id]` | GET | Get session detail |
| `/api/workouts/[id]` | PATCH | Update session (complete, add notes) |
| `/api/workouts/[id]/exercises` | GET | Get exercises for a session |
| `/api/workouts/[id]/exercises/[eid]/sets` | POST | Log a set |
| `/api/exercises` | GET | List exercise library |
| `/api/records` | GET | List personal records |
| `/api/progress/[exerciseId]` | GET | Get progress history for an exercise |
| `/api/schedule` | GET | Get weekly schedule |

---

## 8. Key Business Logic

### Volume Calculation

```
Total Reps = sum of all set reps for an exercise
Volume = weight × total_reps
Session Volume = sum of all exercise volumes in a session
```

### Progressive Overload Detection

```
For exercise with target range [min, max] and target_sets:
1. Get the last completed session for this exercise
2. Check if ALL sets reached >= max reps
3. If yes → show "Ready to increase weight" recommendation
4. If no → show current progress toward top of range
```

### PR Detection (runs after each set log)

```
For the exercise just logged:
1. Compare current weight to best_weight record → update if higher
2. Compare current single-set reps (at this weight) to best_reps → update if higher  
3. Calculate session volume, compare to best_volume → update if higher
4. For compound lifts: calculate estimated 1RM (Epley formula), compare → update if higher

Epley 1RM = weight × (1 + reps / 30)
```

### Compound Exercises (for 1RM estimation)

- Barbell Bench Press
- Incline Barbell Press
- Back Squat
- Romanian Deadlift
- Barbell Row
- Hack Squat

---

## 9. Testing Strategy

| Layer | Tool | Coverage Target |
|-------|------|-----------------|
| **Service Layer** | Vitest | Volume calculation, PR detection, overload logic |
| **API Routes** | Vitest + Supertest | Request validation, response format, auth |
| **Components** | Vitest + React Testing Library | Critical UI interactions (set logging) |
| **E2E** | Playwright | Full workout flow (login → start → log → complete) |

### Priority Tests (V1)

1. Volume and total reps calculation (unit)
2. PR detection logic (unit)
3. Progressive overload recommendation (unit)
4. 1RM estimation (unit)
5. Full workout logging flow (E2E)

---

## 10. Future Extensibility

The architecture supports future versions without restructuring:

| Future Feature | Extension Point |
|---------------|-----------------|
| **V2 Nutrition** | New `meals/` route group, new service layer, new Prisma models. No changes to workout code. |
| **V3 Social** | New `social/` route group, friendship models, shared workout views. |
| **V4 AI Coach** | New service that reads workout history, calls AI API, returns recommendations. |
| **Mobile App** | REST API routes already exist. Add React Native app consuming same API. |

---

## 11. Design System (CSS Custom Properties)

```css
/* Core palette — dark fitness theme */
--color-bg-primary: #0a0a0f;
--color-bg-secondary: #12121a;
--color-bg-card: #1a1a2e;
--color-bg-elevated: #242438;

--color-accent-primary: #6c5ce7;    /* Purple — primary actions */
--color-accent-success: #00d26a;    /* Green — PRs, improvements */
--color-accent-warning: #ffa502;    /* Amber — recommendations */
--color-accent-danger: #ff4757;     /* Red — failure, errors */

--color-text-primary: #f1f1f5;
--color-text-secondary: #8b8b9e;
--color-text-muted: #5a5a6e;

--font-family: 'Inter', system-ui, sans-serif;
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 16px;
```

---

*This document is the source of truth for RepX V1 architecture. Update it as decisions evolve.*
