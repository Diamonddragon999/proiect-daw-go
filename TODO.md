# Project scope checklist

Assessment against [the project requirements PDF](./docs/Cerin%C8%9Be%20Proiect%20Dezvoltarea%20Aplica%C8%9Biilor%20Web%20%C3%AEn%20Golang.pdf), updated for the current repository state on 2026-12-05.

Status means:

- **Done**: present in the current code.
- **Partial**: some of the requirement exists, but it is incomplete or not wired end-to-end.
- **Todo**: no working implementation found.

## What is already in place

- [x] **Go/Gin backend** — routes and handlers are in [`backend/application/App.go`](./backend/application/App.go); database operations and models are in [`backend/database/DatabaseManager.go`](./backend/database/DatabaseManager.go).
- [x] **Relational database and migrations** — SQLite is accessed through `database/sql`; `golang-migrate` applies embedded migrations at startup. The schema and seed data are in [`backend/database/migrations/`](./backend/database/migrations/).
- [x] **Health endpoint and read-only course API** — `GET /api/health`, `GET /api/courses`, and `GET /api/courses/:slug` are registered. Course listing validates query parameters and supports title search, title/newest ordering, and offset pagination.
- [x] **Course catalogue seed data** — the initial migration inserts 59 course records.
- [x] **Guest-facing learning experience** — the frontend has a bilingual landing page, local course catalogue/search, course pages, and published Markdown lessons from bundled files.
- [x] **Course Markdown presentation** — course descriptions are rendered as Markdown, with styled headings and other content; the course hero title uses a smaller semibold style.
- [x] **Lesson editor API** — lessons can be listed, created and updated in SQLite through the API and studio editor. The public lesson pages still use bundled files rather than these records.
- [x] **Basic client-side learning state** — lesson reading progress uses browser local storage, not a persisted user account. Unsaved editor changes remain in the current editor session.
- [x] **Build and deployment checks** — CI runs `go vet`, `go test`, a Go build, and the frontend production build; deployment is gated on CI. A database test covers the seeded README lesson.

## Requirements comparison and remaining work

### 1. Users, authentication, and access control

- [ ] **Implement account storage and registration/sign-in.** The current login/sign-up screen is presentation-only; submitting it shows a mock notice. Google and Microsoft are also UI-only options. There is no user model or authentication endpoint.
- [ ] **Add secure authentication.** Implement JWT or encrypted sessions, password hashing (bcrypt/Argon2), token/session validation middleware, and logout/expiry behavior.
- [ ] **Add roles and RBAC.** Define Guest, Member, and Administrator permissions; enforce them in backend middleware and on protected routes. The current API has no authorization middleware.
- [ ] **Add profile management.** Persist and edit name, email, description, and profile image; implement public/private visibility rules.
- [ ] **Add user relationships.** Implement following and/or join-request behavior and enforce private-profile access rules.

### 2. Search, filtering, sorting, and pagination

- [ ] **Connect the catalogue page to `GET /api/courses`.** The current course page filters a bundled static catalogue in the browser; it does not use the backend list endpoint.
- [ ] **Add domain-appropriate filters and sort options.** The API currently supports title matching and title/newest ordering only. Add applicable filters (for example category/year/semester) and modification-date ordering. Popularity, votes, price, or rating need a defined product model before implementation.
- [ ] **Expose pagination in the frontend.** The API accepts `page` and `per_page`, but the course UI does not request or display paged results.
- [ ] **Handle loading, empty, and API error states.** The shared `useFetch` helper currently converts failed requests to `null` without exposing the error to the page.

### 3. Landing page, validation, and test data

- [ ] **Make landing-page “latest” or “popular” content data-driven.** The current landing page presents static catalogue information and promotional sections; it does not retrieve the latest or most popular resources from the backend.
- [ ] **Complete write-payload validation on both client and server.** Lesson create/update endpoints have server-side validation; verify client-side validation and add validation for future resources.
- [ ] **Expand coherent seed data with the domain model.** Course rows and one README lesson are seeded, but users, roles, profiles, artifacts, and relationships are not persisted or seeded.

### 4. Backend API and project readiness

- [ ] **Complete the core resource API.** Course reads and lesson list/create/read/update endpoints exist; define the remaining resource operations, including lesson deletion and artifacts if applicable, with ownership checks and administrator overrides.
- [ ] **Complete standardized API errors.** Lesson handlers return JSON for validation and selected not-found/conflict cases, but other errors use a panic helper. Return consistent responses for not-found, internal, authentication, and authorization failures.
- [ ] **Expand automated tests.** A database test covers the seeded README lesson; add focused tests for validation, pagination, CRUD, authentication, and authorization.
- [ ] **Keep API documentation current.** [`backend/api_doc.md`](./backend/api_doc.md) currently lists a few intended resource responses; update it to match the implemented routes, payloads, and status codes.
- [ ] **Connect public lessons to persisted content.** The editor saves lessons to the backend, but public course and lesson pages still load their lesson list and content from bundled MDX files.
- [ ] **Connect course repositories.** The course repositories tab currently shows a placeholder rather than configured external materials.
- [ ] **Complete course description localization.** The API selects a `README.md` lesson without filtering by language. Define and implement language selection and fallback; missing descriptions and request errors now have distinct frontend states.
- [ ] **Use a consistent database location.** The default `DATA_DIR` is relative to the backend's working directory; starting it from different directories can select different databases and descriptions. Document and enforce a consistent startup configuration without overwriting existing data.
- [ ] **Replace prototype dashboard/social data.** Connect these screens and the editor to authenticated user data once the account and content APIs exist.

## Suggested implementation order

1. Agree on the persisted resource model and ownership rules; add migrations and expanded seed data.
2. Implement registration/sign-in, password hashing, token/session middleware, and role-based access tests.
3. Add profile and content CRUD endpoints with validation, consistent errors, and ownership/admin authorization.
4. Wire catalogue search, filters, sorting, and pagination to the API; add data-driven landing sections.
5. Connect the editor, dashboard, and social/profile screens to persisted user data.
6. Fill the test gaps and update the API documentation as each feature lands.
