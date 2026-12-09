from pathlib import Path
import textwrap


OUTPUT = Path(__file__).with_name("database-implementation-requirements.pdf")
PAGE_WIDTH, PAGE_HEIGHT = 612, 792
MARGIN = 54

sections = [
    ("title", "Database Implementation Requirements"),
    ("body", "FMI Course Library | Architecture and delivery checklist"),
    ("h1", "Purpose and scope"),
    ("body", "This document translates the existing API notes and frontend behavior into database implementation requirements. It distinguishes the working SQLite-backed course/lesson catalog from features described by the API notes or currently saved only in browser localStorage. Proposed user and activity tables are future scope, not existing schema."),
    ("h1", "Current baseline"),
    ("body", "SQLite is stored at backend data/fmi.sqlite. Go migrations are embedded from backend/database/migrations and applied during DatabaseManager.Open. Foreign-key enforcement and a 5-second busy timeout are enabled; the connection pool is limited to one open connection."),
    ("body", "The schema has courses and lesson. Courses have unique slugs, title, description, and timestamps. Lessons belong to a course with ON DELETE CASCADE and contain a unique slug, title, optional description/content, ordering, publication state, language, category, duration, and timestamps. Seed migrations populate the course catalog and a sample README lesson."),
    ("h1", "Frontend and API evidence"),
    ("body", "The UI loads course descriptions and lessons through /api/courses/description and /api/lessons; lesson creation and update are also exposed through the lesson API client. Lesson records include course_slug, lesson slug, language, category, content, order_index, and timestamps. The frontend filters lesson lists by course and optional language."),
    ("body", "The API notes additionally name course, lesson, artifact, user/profile/friends, user statistics, friends list, landing-page statistics, course list, and lesson POST capabilities. Several are conceptual requirements: user, friend, artifact, and analytics endpoints should not be assumed to have backing tables."),
    ("h1", "1. Core schema requirements"),
    ("body", "Keep the relational catalog as the first-class persisted domain. Recommended minimum invariants:"),
    ("bullet", "courses.slug is non-empty, stable, and unique; title is required. Description supports the course overview shown by the UI. Keep database-generated timestamps and update updated_at on every mutation."),
    ("bullet", "lesson.course_id references a real course; retain cascade deletion only if deleting a course should remove its lessons. Lesson slug is globally unique today; change both schema and API routing if slugs should instead be unique per course."),
    ("bullet", "lesson.order_index is non-negative and deterministic. Define whether order is per course or per language; current insertion appends using max(order_index) for the course, while listing sorts by order_index and id."),
    ("bullet", "language uses supported values en and ro, matching frontend types; category is required for lesson display/filtering. Store Markdown as text and render/sanitize it at the application boundary."),
    ("bullet", "is_published controls visibility. Public reads should not expose drafts if unpublished lessons are introduced; current list query does not filter this field, so publication policy needs an explicit decision."),
    ("h2", "Recommended indexes"),
    ("body", "Preserve unique indexes implied by unique slugs. Add lesson(course_id, language, order_index, id) for course/language lists; consider lesson(course_id, order_index) if language is not part of ordering. Add indexes for demonstrated query patterns."),
    ("body", "Search currently uses title LIKE with pagination and a total count. If search expands or data grows, choose a deliberate SQLite search strategy (such as FTS5) and keep result/count semantics aligned with the API."),
    ("break", ""),
    ("h1", "2. Feature-to-data mapping"),
    ("h2", "Course catalog and course page"),
    ("body", "Persist course identity, slug, display title and summary in courses. Keep slugs stable for links and API lookup. A course description can currently be derived from its README.md lesson; decide whether this remains canonical or a dedicated field is authoritative, and avoid conflicting sources."),
    ("h2", "Lessons and learning content"),
    ("body", "Persist lesson metadata and Markdown content in lesson. Reads resolve by slug, return parent course slug, and list in deterministic course order. Writes validate parent course, slug uniqueness, required title/language/category, and content size. Creation assigns order safely and returns the persisted row; updates change updated_at and distinguish not-found."),
    ("h2", "Artifacts"),
    ("body", "The API notes call for artifact(id) to return HTML. If artifacts are a distinct entity, add an artifacts table with an explicit course/lesson relationship, stable identifier, content type, HTML/content, publication state, and timestamps. Do not overload lesson.content unless artifacts are intentionally lesson attachments."),
    ("h2", "User identity, profile, and friends (future)"),
    ("body", "The API notes describe a user with profile and friend IDs. Select an authentication provider and use its stable subject as a unique external identity. A normalized design is users(id, auth_subject, created_at, updated_at), user_profiles(user_id PK/FK, display_name, email and approved fields), and friendships(user_id, friend_user_id, status, created_at) with a composite key and self-friend prevention. Define directed/mutual semantics and request/accept/block behavior."),
    ("body", "Never authorize using a browser-provided user ID. Enforce access checks in the service layer and avoid storing credentials or unnecessary personal data."),
    ("h2", "Bookmarks, preferences, progress (currently local)"),
    ("body", "The frontend keeps course bookmarks, dashboard layout/stat preferences, profile fields, lesson progress, last-lesson position, and theme in localStorage. For cross-device sync, persist user-scoped bookmarks(user_id, course_id, created_at), user_preferences(user_id, key, value/version), and lesson_progress(user_id, lesson_id, progress_percent, last_viewed_at, completed_at). Use unique user/course and user/lesson constraints; validate progress from 0 to 100."),
    ("body", "Keep local-only behavior until authentication, import UX, and privacy expectations are defined. Dashboard settings are normalized/versioned in frontend code; server persistence must validate values and tolerate older preference shapes rather than trusting arbitrary JSON."),
    ("break", ""),
    ("h1", "3. Table implementation design (all fields)"),
    ("body", "The first two tables below describe the current catalog schema, including the fields added by migrations. Remaining tables are proposed designs for API/frontend capabilities that do not yet have relational storage. Types use SQLite affinity; PK, FK, UQ, NN, and DEFAULT indicate primary key, foreign key, unique, not-null, and default."),
    ("table", "courses — existing"),
    ("field", "id | INTEGER | PK, AUTOINCREMENT | Stable internal identifier."),
    ("field", "slug | TEXT | NN, UQ | Stable URL/API identifier."),
    ("field", "title | TEXT | NN | Course display title."),
    ("field", "description | TEXT | NN, DEFAULT '' | Short summary; define whether README lesson or this field is canonical."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Creation time."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Last modification time; update on writes."),
    ("table", "lesson — existing"),
    ("field", "id | INTEGER | PK, AUTOINCREMENT | Stable internal identifier."),
    ("field", "course_id | INTEGER | NN, FK courses(id) ON DELETE CASCADE | Owning course."),
    ("field", "title | TEXT | NN | Lesson display title."),
    ("field", "slug | TEXT | NN, UQ | Stable lesson identifier; currently unique across all courses."),
    ("field", "description | TEXT | NULL | Short lesson summary."),
    ("field", "content | TEXT | NULL | Lesson body, stored as Markdown."),
    ("field", "duration_minutes | INTEGER | DEFAULT 0 | Estimated duration; require non-negative values."),
    ("field", "order_index | INTEGER | NN | Display order within course; define collision policy."),
    ("field", "is_published | BOOLEAN | NN, DEFAULT 0 | Draft/public visibility flag."),
    ("field", "created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Creation time; current migration permits NULL."),
    ("field", "updated_at | DATETIME | DEFAULT CURRENT_TIMESTAMP | Last modification time; current migration permits NULL."),
    ("field", "language | TEXT | NN, DEFAULT 'en' | Lesson language; constrain to supported en/ro values."),
    ("field", "category | TEXT | NN, DEFAULT 'General' | UI category/filter label."),
    ("table", "users — proposed"),
    ("field", "id | INTEGER | PK, AUTOINCREMENT | Internal user identifier."),
    ("field", "auth_subject | TEXT | NN, UQ | Stable subject from chosen authentication provider; never a password."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Account creation time."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Account record modification time."),
    ("table", "user_profiles — proposed"),
    ("field", "user_id | INTEGER | PK, FK users(id) ON DELETE CASCADE | One profile per account."),
    ("field", "display_name | TEXT | NN, DEFAULT '' | User-visible name."),
    ("field", "email | TEXT | NULL | Optional contact/display field; store only if needed."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Profile creation time."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Profile modification time."),
    ("table", "friendships — proposed"),
    ("field", "user_id | INTEGER | PK part, FK users(id) ON DELETE CASCADE | Initiating/owning user."),
    ("field", "friend_user_id | INTEGER | PK part, FK users(id) ON DELETE CASCADE | Other user; CHECK user_id <> friend_user_id."),
    ("field", "status | TEXT | NN | Define allowed states, e.g. pending, accepted, blocked."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Request/relationship creation time."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Status change time; define mutual relationship semantics."),
    ("table", "artifacts — proposed, only if distinct from lessons"),
    ("field", "id | INTEGER | PK, AUTOINCREMENT | Internal artifact identifier."),
    ("field", "lesson_id | INTEGER | NULL, FK lesson(id) ON DELETE CASCADE | Owning lesson when attached to a lesson."),
    ("field", "slug | TEXT | NN, UQ | Stable API identifier; alternatively use an external stable ID."),
    ("field", "title | TEXT | NN | Artifact label."),
    ("field", "content_type | TEXT | NN | Explicit format, such as text/html."),
    ("field", "content | TEXT | NN | Artifact HTML/content; sanitize on trusted rendering boundary."),
    ("field", "is_published | BOOLEAN | NN, DEFAULT 0 | Visibility state."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Creation time."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Last modification time."),
    ("table", "bookmarks — proposed, replaces localStorage only for signed-in sync"),
    ("field", "user_id | INTEGER | PK part, FK users(id) ON DELETE CASCADE | Owner."),
    ("field", "course_id | INTEGER | PK part, FK courses(id) ON DELETE CASCADE | Bookmarked course; unique pair prevents duplicates."),
    ("field", "created_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Bookmark time."),
    ("table", "user_preferences — proposed"),
    ("field", "user_id | INTEGER | PK part, FK users(id) ON DELETE CASCADE | Owner."),
    ("field", "preference_key | TEXT | PK part, NN | Allowlisted preference name, e.g. dashboard or theme."),
    ("field", "value_json | TEXT | NN | Validated JSON preference payload; schema/version checked by application."),
    ("field", "version | INTEGER | NN, DEFAULT 1 | Payload schema version for safe upgrades."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Last modification time."),
    ("table", "lesson_progress — proposed"),
    ("field", "user_id | INTEGER | PK part, FK users(id) ON DELETE CASCADE | Owner."),
    ("field", "lesson_id | INTEGER | PK part, FK lesson(id) ON DELETE CASCADE | Lesson being tracked."),
    ("field", "progress_percent | INTEGER | NN, DEFAULT 0, CHECK 0..100 | Latest normalized progress."),
    ("field", "last_viewed_at | DATETIME | NULL | Most recent lesson view."),
    ("field", "completed_at | DATETIME | NULL | Completion time, if completed."),
    ("field", "updated_at | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Last progress update."),
    ("table", "learning_events — proposed only after metric definitions"),
    ("field", "id | INTEGER | PK, AUTOINCREMENT | Event identifier."),
    ("field", "user_id | INTEGER | NN, FK users(id) ON DELETE CASCADE | Actor."),
    ("field", "lesson_id | INTEGER | NULL, FK lesson(id) ON DELETE SET NULL | Related lesson, if any."),
    ("field", "event_type | TEXT | NN | Allowlisted event name with documented semantics."),
    ("field", "occurred_at | DATETIME | NN | Event time in UTC; set consistently by trusted server."),
    ("field", "duration_seconds | INTEGER | NULL, CHECK >= 0 | Optional measured duration, not inferred from page opens."),
    ("field", "metadata_json | TEXT | NULL | Small, validated, non-sensitive event context only."),
    ("h2", "Cross-table implementation notes"),
    ("body", "Use composite primary keys for friendships, bookmarks, preferences, and progress as indicated. Add CHECK constraints for language/status/progress and supporting indexes for foreign keys and access paths. Proposed entity ownership, authentication, retention, and deletion semantics must be approved before adding migrations."),
    ("break", ""),
    ("h1", "4. Statistics and API contract"),
    ("body", "The API notes request user activity statistics, friends, and three landing-page statistics, but do not define formulas or retention. Define each metric before schema design: counted event, time zone, reporting window, deduplication, and whether values are live aggregates or snapshots."),
    ("body", "For study-time and lesson activity metrics, add append-only learning_events only after event semantics are agreed (id, user_id, nullable lesson_id, event_type, occurred_at, nullable duration_seconds, constrained/limited metadata). Index user_id with occurred_at and lesson_id with occurred_at. Derive statistics with bounded queries; maintain aggregates only when measured performance justifies them."),
    ("h2", "Map APIs to storage consistently"),
    ("bullet", "GET courses: paginate, search, allowlist sort fields, and return a consistent total count. Course description lookup uses stable slug and defines missing-course/description behavior."),
    ("bullet", "GET lessons: filter by course and optional language; apply publication policy and stable ordering. POST validates and persists atomically. PUT changes allowed fields, preserves identity/order unless requested, and distinguishes not-found, validation, and conflict."),
    ("bullet", "The Go data layer parameterizes values. Continue doing so; dynamic ORDER BY fields must come from an allowlist, never raw request text. Use transactions for multi-row operations and explicitly map unique conflicts, missing rows, and database failures."),
    ("h1", "5. Integrity, migrations, and operations"),
    ("h2", "Schema evolution"),
    ("body", "Add reversible, numbered up/down migrations under backend/database/migrations. Migrations are embedded and run at startup; keep them deterministic and compatible with the supported SQLite version. Table rebuilds must preserve data, indexes, constraints, and foreign keys. Do not edit an applied migration; add a new one."),
    ("h2", "Runtime and reliability"),
    ("body", "Keep foreign keys enabled on every connection. Migration errors must fail startup visibly. Close connections on shutdown. Use transactions for multi-statement writes, bounded contexts, and explicit read ordering. Back up the SQLite file consistently and document restore/rollback procedures before production use."),
    ("h2", "Data lifecycle and privacy"),
    ("body", "Specify deletion behavior for users, courses, lessons, bookmarks, progress, and events. Set retention and export/deletion rules before collecting activity. Avoid sensitive data in event metadata and logs. Apply least-privilege access at the application boundary and keep database files/backups out of public static directories."),
    ("h1", "6. Acceptance checklist"),
    ("bullet", "Migrations create and upgrade schema from empty and prior-release databases; rollback behavior is tested where supported."),
    ("bullet", "Foreign-key violations, duplicate slugs, invalid language/progress, and invalid parent references are rejected predictably."),
    ("bullet", "Course/lesson API responses match frontend types, with deterministic ordering, correct language filtering, and clear empty/not-found cases."),
    ("bullet", "Concurrent lesson creation does not allocate duplicate order values; ordering constraints/transaction strategy are tested if required."),
    ("bullet", "Public endpoints follow publication and authorization policy; user-owned data cannot be read or changed by another user."),
    ("bullet", "Search, pagination, sorting, and total-count behavior are covered by database tests; dynamic sorting accepts only approved columns."),
    ("bullet", "Data migration and backup/restore procedures are documented before user profiles or activity data ship."),
    ("h2", "Source basis"),
    ("body", "Repository evidence: docs/api_doc.md; docs/database_docs/erd.mmd; backend/database/DatabaseManager.go; backend/database/migrations/000001-000005; web/src/data/courseApi.ts, lessonApi.ts, dashboardPrefs.ts, bookmarks.ts, lessonProgress.ts and profile.ts. This document states requirements and decisions to make; proposed future entities/endpoints are not claimed to exist."),
]


def escape_pdf(text):
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def make_pages():
    pages, commands = [], []
    y = PAGE_HEIGHT - 56
    page_number = 1

    def finish_page():
        nonlocal commands, y, page_number
        commands.append(f"BT /F1 8 Tf {MARGIN} 28 Td (FMI Course Library | Database implementation requirements) Tj ET")
        commands.append(f"BT /F1 8 Tf 530 28 Td ({page_number}) Tj ET")
        pages.append("\n".join(commands).encode("latin-1", "replace"))
        commands, y = [], PAGE_HEIGHT - 56
        page_number += 1

    for kind, text in sections:
        if kind == "break":
            finish_page()
            continue
        if kind == "title":
            commands.append(f"BT /F2 22 Tf {MARGIN} {y} Td ({escape_pdf(text)}) Tj ET")
            y -= 31
            continue
        if kind == "h1":
            y -= 8
            commands.append(f"BT /F2 14 Tf {MARGIN} {y} Td ({escape_pdf(text)}) Tj ET")
            y -= 20
            continue
        if kind == "h2":
            y -= 4
            commands.append(f"BT /F2 11 Tf {MARGIN} {y} Td ({escape_pdf(text)}) Tj ET")
            y -= 15
            continue
        if kind == "table":
            y -= 4
            commands.append(f"BT /F2 10 Tf {MARGIN} {y} Td ({escape_pdf(text)}) Tj ET")
            y -= 14
            continue
        if kind == "field":
            wrapped = textwrap.wrap(text, width=94, subsequent_indent="    ")
            for line in wrapped:
                commands.append(f"BT /F1 8 Tf {MARGIN} {y} Td ({escape_pdf(line)}) Tj ET")
                y -= 10
                if y < 48:
                    finish_page()
            continue
        wrapped = textwrap.wrap(text, width=88 if kind == "bullet" else 94)
        for line_index, line in enumerate(wrapped or [""]):
            prefix = "- " if kind == "bullet" and line_index == 0 else ("   " if kind == "bullet" else "")
            commands.append(f"BT /F1 9 Tf {MARGIN} {y} Td ({escape_pdf(prefix + line)}) Tj ET")
            y -= 12
            if y < 48:
                finish_page()
    if commands:
        finish_page()
    return pages


def write_pdf(page_streams):
    objects = []

    def add(data):
        objects.append(data if isinstance(data, bytes) else data.encode("latin-1"))
        return len(objects)

    regular = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    bold = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
    page_ids = []
    for stream in page_streams:
        content = add(b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream")
        page_ids.append(add(
            f"<< /Type /Page /Parent PAGES_ID 0 R /MediaBox [0 0 {PAGE_WIDTH} {PAGE_HEIGHT}] "
            f"/Resources << /Font << /F1 {regular} 0 R /F2 {bold} 0 R >> >> /Contents {content} 0 R >>"
        ))
    pages_id = add("<< /Type /Pages /Kids [" + " ".join(f"{p} 0 R" for p in page_ids) + f"] /Count {len(page_ids)} >>")
    for page_id in page_ids:
        objects[page_id - 1] = objects[page_id - 1].replace(b"PAGES_ID", str(pages_id).encode())
    catalog = add(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")
    pdf, offsets = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"), [0]
    for index, data in enumerate(objects, 1):
        offsets.append(len(pdf))
        pdf += f"{index} 0 obj\n".encode() + data + b"\nendobj\n"
    xref = len(pdf)
    pdf += f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode()
    for offset in offsets[1:]:
        pdf += f"{offset:010d} 00000 n \n".encode()
    pdf += f"trailer\n<< /Size {len(objects) + 1} /Root {catalog} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    OUTPUT.write_bytes(pdf)
    print(f"Wrote {OUTPUT} ({len(page_streams)} pages, {len(pdf)} bytes)")


write_pdf(make_pages())
