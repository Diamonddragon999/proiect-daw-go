# Project scope checklist

Assessment against [the project requirements PDF](./docs/Cerin%C8%9Be%20Proiect%20Dezvoltarea%20Aplica%C8%9Biilor%20Web%20%C3%AEn%20Golang.pdf), updated for the current repository state on 2026-12-08.

Each checkbox is an independently verifiable task. The HTML companion presents the same work as a kanban board.

## What is already in place

- [x] **Go/Gin backend** — routes and handlers are in [`backend/application/App.go`](./backend/application/App.go); database operations and models are in [`backend/database/DatabaseManager.go`](./backend/database/DatabaseManager.go).
- [x] **Relational database and migrations** — SQLite is accessed through `database/sql`; `golang-migrate` applies migrations at startup. The schema and seed data are in [`backend/database/migrations/`](./backend/database/migrations/).
- [x] **Health endpoint and read-only course API** — `GET /api/health`, `GET /api/courses`, and `GET /api/courses/:slug` are registered. Course listing validates query parameters and supports title search, title/newest ordering, and offset pagination.
- [x] **Course catalogue seed data** — the initial migration inserts 59 course records.
- [x] **Guest-facing learning experience** — the frontend has a bilingual landing page, local course catalogue/search, course pages, and published Markdown lessons from bundled files.
- [x] **Course Markdown presentation** — course descriptions render as Markdown with styled headings and other content.
- [x] **Lesson editor API** — lessons can be listed, created, and updated in SQLite through the API and studio editor. Public lesson pages still use bundled files.
- [x] **Basic client-side learning state** — lesson reading progress uses browser local storage; unsaved editor changes remain in the current editor session.
- [x] **Minimal admin panel** — `/admin` provides a content overview with course/lesson counts and shortcuts to the existing studio tools; administrator authentication and authorization remain future work.
- [x] **Build and deployment checks** — CI runs `go vet`, `go test`, a Go build, and the frontend production build; deployment is gated on CI.

## To do

### Accounts, authentication, and access control

#### Account persistence and registration
  - [ ] Define a user model and migration with a unique, normalized email.
  - [ ] Validate registration input on the server and return field-level errors.
  - [ ] Hash passwords with bcrypt or Argon2; never store plaintext passwords.
  - [ ] Add registration and sign-in endpoints with duplicate-account and invalid-credential responses.
  - [ ] Connect the login/sign-up form to the API and show loading, success, and error states.
  - [ ] Remove or clearly disable Google and Microsoft sign-in until provider authentication exists.
#### Session lifecycle
  - [ ] Choose JWT or encrypted sessions and document the choice.
  - [ ] Add authentication middleware that validates credentials and expiry.
  - [ ] Implement logout and session/token expiry behavior.
  - [ ] Add tests for missing, invalid, expired, and valid credentials.
#### Roles and authorization
  - [ ] Define Guest, Member, and Administrator capabilities for each protected operation.
  - [ ] Add role persistence and assign a safe default role during registration.
  - [ ] Enforce role checks in middleware and test allowed and denied access.
#### Profile management
  - [ ] Persist profile name, description, image reference, and public/private visibility.
  - [ ] Add authenticated profile read and update endpoints with input validation.
  - [ ] Add profile editing UI and display saved profile data.
  - [ ] Enforce visibility rules when reading another user's profile.
#### User relationships
  - [ ] Decide whether relationships are follows, approval-based requests, or both.
  - [ ] Persist relationship and request states with uniqueness and self-follow constraints.
  - [ ] Add request, accept/decline, follow/unfollow, and listing endpoints as applicable.
  - [ ] Enforce private-profile access using accepted relationships.

### Course discovery and catalogue

#### Backend-driven catalogue
  - [ ] Replace the bundled catalogue source on the Courses page with `GET /api/courses`.
  - [ ] Map API course records to the existing cards without changing their presentation.
  - [ ] Keep the frontend language and URL state in sync with catalogue queries.
#### Filtering and sorting
  - [ ] Confirm which course fields exist or need migrations (such as year and semester).
  - [ ] Add validated category, year, and semester filters to the API where supported by the model.
  - [ ] Add description matching and modification-date ordering.
  - [ ] Keep SQL ordering restricted to an allowlist of supported sort keys.
#### Frontend pagination
  - [ ] Send `page` and `per_page` to the API and reset the page when filters change.
  - [ ] Display the current page and total result count.
  - [ ] Add previous/next controls with disabled boundary states.
#### Request states
  - [ ] Update the shared fetch helper or catalogue request to expose loading and error state.
  - [ ] Render loading, empty-result, and retryable error states on the Courses page.
  - [ ] Test successful, empty, and failed catalogue requests.

### Landing page, validation, and development data

#### Data-driven landing page
  - [ ] Decide which existing sections should represent latest or popular content.
  - [ ] Add backend list/query support for the selected content and ordering.
  - [ ] Connect the landing page and provide loading, empty, and error states.
#### Write validation
  - [ ] Document shared rules for lesson and future resource payloads.
  - [ ] Add frontend validation and field-level feedback for lesson create/update.
  - [ ] Add backend boundary tests for required, malformed, and over-limit values.
  - [ ] Keep validation and error messages consistent between UI and API.
#### Seed data
  - [ ] Agree on the domain entities and relationships to include in development data.
  - [ ] Add reversible migrations for representative resources and fictional users.
  - [ ] Seed lessons, repositories, and artifacts with valid references to courses.
  - [ ] Verify seed migrations can be applied and rolled back without touching user data.

### API, content, and project readiness

#### Resource API and ownership
  - [ ] Confirm the required resource types and CRUD operations before extending the schema.
  - [ ] Add lesson deletion with not-found and authorization behavior.
  - [ ] Define and implement artifact persistence and CRUD if artifacts remain in scope.
  - [ ] Require ownership for member writes and administrator override where appropriate.
#### Consistent API errors
  - [ ] Define a shared JSON error shape and status-code mapping.
  - [ ] Replace panic-style handling in request handlers with explicit internal-error responses.
  - [ ] Add tests for not-found, conflict, validation, internal, unauthenticated, and forbidden errors.
#### Automated tests
  - [ ] Add focused course query tests for search, sort allowlists, and pagination boundaries.
  - [ ] Add lesson validation and CRUD tests, including deletion once implemented.
  - [ ] Add authentication and authorization tests alongside those features.
  - [ ] Keep test database setup isolated and deterministic.
#### API documentation
  - [ ] Document current routes, query parameters, payloads, and response schemas.
  - [ ] Record error response shapes and status codes for each endpoint.
  - [ ] Update [`backend/api_doc.md`](./backend/api_doc.md) whenever an endpoint changes.
#### Persisted public lessons
  - [ ] Define how bundled lessons and database lessons coexist during migration.
  - [ ] Load public lesson lists from the backend API.
  - [ ] Load lesson content from persisted records and preserve Markdown rendering.
  - [ ] Add fallback/error behavior and verify old bundled lesson URLs still work.
#### Course repositories
  - [ ] Define repository fields, validation, and course relationship.
  - [ ] Add repository persistence/API support or document the chosen source of truth.
  - [ ] Replace the repositories-tab placeholder with configured materials and an empty state.
#### Course description localization
  - [ ] Choose language selection and fallback rules for README lessons.
  - [ ] Apply language selection to the description API query.
  - [ ] Test available, fallback, and missing translations in both supported languages.
#### Database location
  - [ ] Define the canonical default database path independent of the current working directory.
  - [ ] Preserve the `DATA_DIR` override and document its behavior.
  - [ ] Test startup from the repository root and backend directory without creating divergent databases.
#### Dashboard and social data
  - [ ] Identify which dashboard and social views require authenticated user data.
  - [ ] Replace prototype lists and counts with API-backed user-specific data.
  - [ ] Add loading, empty, and error states and verify private data is authorization-protected.

## Suggested delivery sequence

1. Agree on user, content, and ownership models; implement migrations and deterministic seed data.
2. Implement account registration, authentication, and role enforcement with tests.
3. Add profile, relationship, lesson, and artifact APIs with validation and consistent errors.
4. Connect course discovery and public lesson pages to persisted API data.
5. Connect landing, dashboard, editor, and social screens to authenticated data.
6. Keep tests and [`backend/api_doc.md`](./backend/api_doc.md) current as each API change lands.
