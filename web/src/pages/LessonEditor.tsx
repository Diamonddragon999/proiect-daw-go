import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Eye,
  FileText,
  Folder,
  FolderOpen,
  Pencil,
  Plus,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { useParams } from "react-router-dom";
import { MarkdownFormater } from "@/components/MarkdownFormater";
import { courses } from "@/data/courseCatalog";
import { getCourseDescription } from "@/data/courseApi";
import {
  createLesson,
  LessonApiError,
  listLessons,
  updateLesson,
  type ApiLesson,
  type LessonUpdateInput,
  type NewLessonInput,
} from "@/data/lessonApi";
import { dictionaries, isLanguage, type Language } from "@/i18n";

interface OpenDocument {
  lesson: ApiLesson;
  draft: LessonUpdateInput;
  saving: boolean;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function toDraft(lesson: ApiLesson): LessonUpdateInput {
  return {
    title: lesson.title,
    category: lesson.category,
    description: lesson.description,
    content: lesson.content,
  };
}

function isDirty(doc: OpenDocument): boolean {
  return (
    doc.draft.title !== doc.lesson.title ||
    doc.draft.category !== doc.lesson.category ||
    doc.draft.description !== doc.lesson.description ||
    doc.draft.content !== doc.lesson.content
  );
}

export default function LessonEditor() {
  const { lang } = useParams();
  const language: Language = isLanguage(lang) ? lang : "en";
  const t = dictionaries[language].lessonEditor;

  const [documents, setDocuments] = useState<Record<string, OpenDocument>>({});
  const [openSlugs, setOpenSlugs] = useState<string[]>([]);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saveError, setSaveError] = useState<string | null>(null);

  const [browseOpen, setBrowseOpen] = useState(false);
  const [browseCourse, setBrowseCourse] = useState(courses[0]?.slug ?? "");
  const [newLessonOpen, setNewLessonOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );

  const active = activeSlug ? documents[activeSlug] : undefined;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  const openLesson = (lesson: ApiLesson) => {
    setDocuments((prev) =>
      prev[lesson.slug]
        ? prev
        : { ...prev, [lesson.slug]: { lesson, draft: toDraft(lesson), saving: false } },
    );
    setOpenSlugs((prev) => (prev.includes(lesson.slug) ? prev : [...prev, lesson.slug]));
    setActiveSlug(lesson.slug);
    setSaveError(null);
  };

  const closeLesson = (slug: string) => {
    const doc = documents[slug];
    if (doc && isDirty(doc) && !window.confirm(t.discard)) return;
    const index = openSlugs.indexOf(slug);
    const next = openSlugs.filter((item) => item !== slug);
    setOpenSlugs(next);
    if (activeSlug === slug) {
      setActiveSlug(next[Math.min(index, next.length - 1)] ?? null);
    }
    setDocuments((prev) => {
      const remaining = { ...prev };
      delete remaining[slug];
      return remaining;
    });
  };

  const updateDraft = (patch: Partial<LessonUpdateInput>) => {
    if (!activeSlug) return;
    setDocuments((prev) => ({
      ...prev,
      [activeSlug]: { ...prev[activeSlug], draft: { ...prev[activeSlug].draft, ...patch } },
    }));
  };

  const save = async () => {
    if (!active) return;
    const slug = active.lesson.slug;
    setSaveError(null);
    setDocuments((prev) => ({ ...prev, [slug]: { ...prev[slug], saving: true } }));
    try {
      const saved = await updateLesson(slug, active.draft);
      setDocuments((prev) => ({ ...prev, [slug]: { ...prev[slug], lesson: saved, saving: false } }));
    } catch (error) {
      setSaveError(errorMessage(error, t.genericError));
      setDocuments((prev) => ({ ...prev, [slug]: { ...prev[slug], saving: false } }));
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleCreated = (lesson: ApiLesson) => {
    setNewLessonOpen(false);
    setBrowseCourse(lesson.course_slug);
    openLesson(lesson);
  };

  return (
    <div className="h-[calc(100dvh-7rem)] overflow-hidden bg-background px-2 py-2 sm:px-4 sm:py-4 md:h-screen md:px-3 md:py-5">
      <div className="grid h-full gap-3 md:grid-cols-[280px_minmax(420px,1fr)]">
        <aside className="hidden min-h-0 flex-col md:flex">
          <div className="mb-4 flex h-16 shrink-0 items-center justify-between px-1">
            <h1 className="text-lg font-normal text-(--text-900)">{t.explorer}</h1>
            <div className="flex items-center gap-1">
              <IconButton
                label={t.browse}
                icon={browseOpen ? FolderOpen : Folder}
                onClick={() => setBrowseOpen(true)}
              />
              <IconButton label={t.newLesson} icon={Plus} onClick={() => setNewLessonOpen(true)} />
            </div>
          </div>

          <nav
            className="min-h-0 flex-1 space-y-1 overflow-y-auto px-1"
            aria-label={t.openLessons}
          >
            {openSlugs.length === 0 && <p className="px-2 py-1 text-sm text-(--text-600)">{t.noOpen}</p>}
            {openSlugs.map((slug) => {
              const doc = documents[slug];
              if (!doc) return null;
              const isActive = slug === activeSlug;
              return (
                <div
                  key={slug}
                  className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-(--fmi-accent) text-(--text-900)"
                      : "text-(--text-800) hover:bg-(--navbar-gray-highlight)"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSlug(slug)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <LessonFileIcon small readme={doc.lesson.title === "README.md"} />
                    <span className="truncate">{doc.draft.title || doc.lesson.title}</span>
                    {isDirty(doc) && (
                      <span className="size-1.5 shrink-0 rounded-full bg-amber-400" aria-label={t.unsaved} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => closeLesson(slug)}
                    aria-label={`${t.close} ${doc.lesson.title}`}
                    className="rounded-md p-0.5 opacity-50 hover:opacity-100"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              );
            })}

          </nav>
        </aside>

        <section className="flex min-h-0 flex-col overflow-hidden rounded-none border-0 bg-transparent p-0 shadow-none md:rounded-3xl md:border md:border-(--border) md:bg-(--fmi-accent) md:p-4 md:shadow-sm lg:p-6">
          {!active ? (
            <div className="hidden flex-1 flex-col items-center justify-center gap-3 text-center md:flex">
              <h2 className="text-xl font-semibold text-(--text-900)">{t.noOpen}</h2>
              <p className="max-w-sm text-sm text-(--text-600)">{t.noOpenHint}</p>
              <button
                type="button"
                onClick={() => setBrowseOpen(true)}
                className="mt-2 inline-flex items-center gap-2 rounded-4xl border border-(--border) px-5 py-2.5 text-sm font-medium text-(--text-800) transition-colors hover:bg-(--navbar-gray)"
              >
                <FolderOpen aria-hidden="true" className="size-4" />
                {t.browse}
              </button>
              <button
                type="button"
                onClick={() => setNewLessonOpen(true)}
                className="mt-2 inline-flex items-center gap-2 rounded-4xl bg-(--fmi-blue) px-5 py-2.5 text-sm font-light text-white"
              >
                <Plus aria-hidden="true" className="size-4" />
                {t.newLesson}
              </button>
            </div>
          ) : (
            <>
              <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-1 sm:px-2">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveSlug(null)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full border border-(--border) transition-colors hover:bg-(--navbar-gray-highlight) md:hidden"
                    aria-label={t.close}
                  >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                  </button>
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-normal text-(--text-900)">
                      {active.draft.title || t.untitled}
                    </h2>
                    <p className="text-xs text-(--text-600)">
                      {active.saving ? t.saving : isDirty(active) ? t.unsaved : t.saved}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="flex rounded-4xl bg-(--fmi-accent) p-1">
                    <ModeButton current={mode} value="edit" onSelect={setMode} icon={Pencil} label={t.edit} />
                    <ModeButton current={mode} value="preview" onSelect={setMode} icon={Eye} label={t.preview} />
                  </div>
                  <button
                    type="button"
                    onClick={() => void save()}
                    disabled={active.saving || !isDirty(active)}
                    className="inline-flex items-center justify-center rounded-4xl bg-(--fmi-blue) px-5 py-2.5 text-sm font-light text-white transition-colors hover:bg-(--navbar-gray-highlight) disabled:opacity-50"
                  >
                    {t.save}
                  </button>
                </div>
              </header>

              {saveError && <p className="px-2 pb-2 text-sm text-red-600">{saveError}</p>}

              {mode === "edit" ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div className="grid gap-3 px-1 pb-4 sm:grid-cols-2 sm:px-2">
                    <MetaField label={t.title}>
                      <input
                        value={active.draft.title}
                        onChange={(event) => updateDraft({ title: event.target.value })}
                        className="w-full rounded-xl bg-(--navbar-gray) px-3 py-2 text-(--text-900) outline-none"
                      />
                    </MetaField>
                    <MetaField label={t.category}>
                      <input
                        value={active.draft.category}
                        onChange={(event) => updateDraft({ category: event.target.value })}
                        className="w-full rounded-xl bg-(--navbar-gray) px-3 py-2 text-(--text-900) outline-none"
                      />
                    </MetaField>
                    <div className="sm:col-span-2">
                      <MetaField label={t.description}>
                        <input
                          value={active.draft.description}
                          onChange={(event) => updateDraft({ description: event.target.value })}
                          className="w-full rounded-xl bg-(--navbar-gray) px-3 py-2 text-(--text-900) outline-none"
                        />
                      </MetaField>
                    </div>
                  </div>
                  <EditView
                    content={active.draft.content}
                    onContentChange={(content) => updateDraft({ content })}
                    placeholder={t.contentPlaceholder}
                    label={t.contentLabel}
                  />
                </div>
              ) : (
                <article className="min-h-0 flex-1 overflow-y-auto">
                  <div className="mx-auto max-w-3xl px-5 py-10 text-(--text-800) sm:px-8">
                    <h1 className="text-3xl font-bold leading-tight tracking-tight text-(--text-900) sm:text-4xl">
                      {active.draft.title || t.previewTitle}
                    </h1>
                    {active.draft.description && (
                      <p className="mt-4 max-w-2xl text-base leading-7 text-(--text-600)">
                        {active.draft.description}
                      </p>
                    )}
                    <div className="mt-8">
                      <MarkdownFormater>{active.draft.content}</MarkdownFormater>
                    </div>
                  </div>
                </article>
              )}
            </>
          )}
          {isMobile && (
            <div className={`${active ? "hidden" : "flex"} min-h-0 flex-1 flex-col`}>
              <MobileLessonsExplorer
                language={language}
                documents={documents}
                onOpenLesson={openLesson}
                onNewLesson={() => setNewLessonOpen(true)}
              />
            </div>
          )}
        </section>
      </div>

      {browseOpen && (
        <BrowseLessonsModal
          language={language}
          course={browseCourse}
          onCourseChange={setBrowseCourse}
          onClose={() => {
            setBrowseOpen(false);
          }}
          onNewLesson={() => {
            setBrowseOpen(false);
            setNewLessonOpen(true);
          }}
          onOpenLesson={(lesson) => {
            openLesson(lesson);
            setBrowseOpen(false);
          }}
        />
      )}
      {newLessonOpen && (
        <NewLessonModal
          language={language}
          initialCourse={browseCourse}
          onClose={() => setNewLessonOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

function IconButton({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-full text-(--text-900) transition hover:bg-(--navbar-gray-highlight)"
    >
      <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
    </button>
  );
}

function LessonFileIcon({ readme = false, small = false }: { readme?: boolean; small?: boolean }) {
  return (
    <span
      className={`relative block shrink-0 drop-shadow-sm ${
        small ? "h-6 w-[1.2rem]" : "h-14 w-11 transition-transform group-hover:-translate-y-0.5 group-hover:scale-105"
      }`}
    >
      <svg aria-hidden="true" className="size-full" viewBox="0 0 44 56" fill="none">
        <path d="M6 1h22l15 15v36a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3Z" fill="var(--fmi-accent)" stroke="var(--border)" strokeWidth="1.5" />
        <path d="M28 1v12a3 3 0 0 0 3 3h12L28 1Z" fill="var(--navbar-gray-highlight)" stroke="var(--border)" strokeWidth="1.5" strokeLinejoin="round" />
        {!readme && (
          <>
            <rect x="9" y="24" width="16" height="3" rx="1.5" fill="var(--fmi-blue)" />
            <rect x="9" y="32" width="26" height="2.5" rx="1.25" fill="var(--text-500)" opacity=".4" />
            <rect x="9" y="38" width="26" height="2.5" rx="1.25" fill="var(--text-500)" opacity=".4" />
            <rect x="9" y="44" width="18" height="2.5" rx="1.25" fill="var(--text-500)" opacity=".4" />
          </>
        )}
      </svg>
      {readme && (
        <BookOpen
          aria-hidden="true"
          className={`absolute inset-x-0 mx-auto text-(--fmi-blue) ${small ? "bottom-1 size-3" : "bottom-3 size-6"}`}
          strokeWidth={small ? 2.25 : 1.75}
        />
      )}
    </span>
  );
}

function MobileLessonsExplorer({
  language,
  documents,
  onOpenLesson,
  onNewLesson,
}: {
  language: Language;
  documents: Record<string, OpenDocument>;
  onOpenLesson: (lesson: ApiLesson) => void;
  onNewLesson: () => void;
}) {
  const t = dictionaries[language].lessonEditor;
  const [lessons, setLessons] = useState<ApiLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all(
      courses.map(async (course) => {
        try {
          return {
            courseSlug: course.slug,
            items: await listLessons(course.slug),
          };
        } catch (loadError) {
          return { courseSlug: course.slug, error: loadError };
        }
      }),
    )
      .then((results) => {
        if (cancelled) return;
        const failures = results.filter((result) => "error" in result);
        for (const failure of failures) {
          console.error(`Failed to load lessons for course "${failure.courseSlug}"`, failure.error);
        }
        setError(failures.length > 0 ? t.partialLoad : null);
        setLessons(
          results.flatMap((result) =>
            "items" in result ? result.items ?? [] : [],
          ),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [language, t.partialLoad]);

  const query = search.trim().toLocaleLowerCase();
  const visibleLessons = lessons.filter((lesson) => {
    const course = courses.find((item) => item.slug === lesson.course_slug);
    return [
      lesson.title,
      lesson.description,
      lesson.category,
      course?.title[language] ?? "",
    ].some((value) => value.toLocaleLowerCase().includes(query));
  });
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="pb-12 pt-4">
        <div className="flex w-full justify-end gap-2">
          <div className="flex min-w-0 flex-1 items-center justify-end">
            <label
              aria-hidden={!searchOpen}
              className={`flex h-12 overflow-hidden rounded-l-full border border-r-0 border-(--border) bg-(--fmi-accent) transition-[width,opacity] duration-300 ease-out ${
                searchOpen ? "w-[calc(100%-3rem)] opacity-100" : "w-0 border-0 opacity-0"
              }`}
              htmlFor="lesson-search"
            >
              {searchOpen && (
                <input
                  autoFocus
                  className="min-w-0 flex-1 bg-transparent pl-4 pr-4 text-sm text-(--text-900) outline-none placeholder:text-(--text-500)"
                  id="lesson-search"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.searchLessons}
                  type="search"
                  value={search}
                />
              )}
            </label>
            <button
              aria-controls="lesson-search"
              aria-expanded={searchOpen}
              aria-label={t.searchLessons}
              className={`grid size-12 place-items-center rounded-full bg-(--fmi-accent) text-(--text-700) shadow-sm transition-colors hover:bg-(--navbar-gray) ${
                searchOpen ? "rounded-l-none" : ""
              }`}
              onClick={() => {
                if (searchOpen) {
                  setSearch("");
                  setSearchOpen(false);
                } else {
                  setSearchOpen(true);
                }
              }}
              type="button"
            >
              <Search aria-hidden="true" className="size-5" />
            </button>
          </div>
          <button
            aria-label={t.newLesson}
            className="grid size-12 place-items-center rounded-full border border-(--fmi-blue) bg-(--fmi-blue) text-white shadow-sm transition-colors hover:brightness-110"
            onClick={onNewLesson}
            type="button"
          >
            <Plus aria-hidden="true" className="size-5" />
          </button>
        </div>
        <h2 className="mt-8 text-center text-5xl font-semibold tracking-tight text-(--text-900)">{t.yourLessons}</h2>
      </header>
      <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto pb-2">
        {error && <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">{error}</p>}
        {loading && <p className="py-4 text-center text-sm text-(--text-600)" role="status">{t.loading}</p>}
        {!loading && lessons.length === 0 && !error && (
          <div className="flex min-h-64 flex-1 items-center justify-center px-6 text-center">
            <p className="max-w-sm text-2xl font-semibold tracking-tight text-(--text-700)">{t.emptyAllLessons}</p>
          </div>
        )}
        {!loading && lessons.length > 0 && visibleLessons.length === 0 && (
          <p className="py-10 text-center text-lg font-medium text-(--text-600)">{t.noLessonMatch}</p>
        )}
        <ul className="grid auto-rows-min grid-cols-2 content-start gap-3">
          {visibleLessons.map((lesson) => {
            const isCourseOverview = lesson.title === "README.md";
            return (
              <li key={`${lesson.course_slug}/${lesson.slug}`}>
                <button
                    className="group flex h-full min-h-36 w-full flex-col items-start justify-between gap-4 rounded-2xl bg-(--fmi-accent) p-4 text-left shadow-md transition-[background-color,box-shadow] hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue) dark:hover:bg-(--fmi-accent)"
                    onClick={() => onOpenLesson(lesson)}
                    type="button"
                  >
                    <span className="min-w-0 w-full">
                      <span className="flex items-start justify-between gap-2">
                        <span className="min-w-0 flex-1 line-clamp-2 text-base font-semibold leading-snug text-(--text-900) group-hover:text-(--fmi-blue)">
                          {isCourseOverview ? t.courseOverview : lesson.title}
                        </span>
                        <span className="shrink-0 rounded-lg bg-(--navbar-gray) px-2 py-1 text-[10px] font-semibold uppercase text-(--text-600)">
                          {lesson.language}
                        </span>
                      </span>
                      {documents[lesson.slug] && isDirty(documents[lesson.slug]) && (
                        <span aria-label={t.unsaved} className="mt-1 block size-2 rounded-full bg-amber-400" />
                      )}
                      {(lesson.description || isCourseOverview) && (
                        <span className="mt-2 block line-clamp-2 text-xs leading-snug text-(--text-600)">{lesson.description || t.courseOverview}</span>
                      )}
                    </span>
                  </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function MetaField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-medium text-(--text-600)">
      {label}
      {children}
    </label>
  );
}

function EditView({
  content,
  onContentChange,
  placeholder,
  label,
}: {
  content: string;
  onContentChange: (content: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-1 pb-1 sm:px-2">
    <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-(--border) bg-(--background) text-sm shadow-inner">
        <textarea
          value={content}
          onChange={(event) => onContentChange(event.target.value)}
          spellCheck
          aria-label={label}
          placeholder={placeholder}
          className="min-w-0 flex-1 resize-none overflow-auto bg-transparent p-4 font-mono leading-6 text-(--text-800) outline-none placeholder:text-(--text-500) placeholder:opacity-60 [scrollbar-color:var(--border)_transparent]"
        />
      </div>
    </div>
  );
}

const fieldClass =
  "w-full rounded-2xl border border-transparent bg-(--navbar-gray) px-4 py-3 text-(--text-900) outline-none transition-[border-color,box-shadow] placeholder:text-(--text-500) hover:border-(--border) focus:border-(--fmi-blue) focus:ring-4 focus:ring-(--fmi-blue)/15";

function ModalFrame({
  title,
  subtitle,
  closeLabel,
  onClose,
  onSubmit,
  footer,
  headerAction,
  sizeClass,
  children,
}: {
  title: string;
  subtitle?: string;
  closeLabel: string;
  onClose: () => void;
  onSubmit?: () => void;
  footer?: ReactNode;
  headerAction?: ReactNode;
  sizeClass: string;
  children: ReactNode;
}) {
  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit?.();
        }}
        className={`pop-in flex flex-col overflow-hidden rounded-none bg-(--fmi-accent) text-(--text-900) shadow-2xl md:rounded-[2rem] ${sizeClass}`}
      >
        <header className="flex items-center gap-4 px-4 py-3 md:px-7 md:py-5">
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
            {subtitle && <p className="truncate text-sm text-(--text-600)">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="rounded-full p-2 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </header>
        <div className="mx-4 h-px bg-(--border) md:mx-7" />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        {footer && <footer className="border-t border-(--border) px-4 py-4 md:px-7">{footer}</footer>}
      </form>
    </div>
  );
}

function BrowseLessonsModal({
  language,
  course,
  onCourseChange,
  onClose,
  onNewLesson,
  onOpenLesson,
}: {
  language: Language;
  course: string;
  onCourseChange: (slug: string) => void;
  onClose: () => void;
  onNewLesson: () => void;
  onOpenLesson: (lesson: ApiLesson) => void;
}) {
  const t = dictionaries[language].lessonEditor;
  const [lessons, setLessons] = useState<ApiLesson[]>([]);
  const [readme, setReadme] = useState<ApiLesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [serverErrorStatus, setServerErrorStatus] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!course) return;
    let cancelled = false;
    setLessons([]);
    setReadme(null);
    setLoading(true);
    setError(null);
    setServerErrorStatus(null);
    listLessons(course)
      .then(async (items) => {
        if (cancelled) return;
        const existingReadme = items.find((lesson) => lesson.title === "README.md");
        if (existingReadme) {
          setReadme(existingReadme);
        } else if (course === "logica-matematica-si-computationala") {
          const description = await getCourseDescription(course);
          if (cancelled) return;
          setReadme(
            description === null
              ? null
              : {
                  id: 0,
                  course_slug: course,
                  slug: `readme-${course}`,
                  title: "README.md",
                  language: "en",
                  category: "General",
                  description: "Course overview",
                  content: description,
                  order_index: -1,
                  created_at: "",
                  updated_at: "",
                },
          );
        } else {
          setReadme(null);
        }
        setLessons(items.filter((lesson) => lesson.title !== "README.md"));
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(errorMessage(err, t.genericError));
          setServerErrorStatus(err instanceof LessonApiError && err.status >= 500 ? err.status : null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [course, t.genericError]);

  const query = search.trim().toLowerCase();
  const visibleCourses = courses.filter((item) =>
    [item.title.en, item.title.ro].some((title) => title.toLowerCase().includes(query)),
  );
  const selected = courses.find((item) => item.slug === course);
  const groups = Array.from(
    lessons.reduce<Map<string, ApiLesson[]>>((acc, lesson) => {
      acc.set(lesson.category, [...(acc.get(lesson.category) ?? []), lesson]);
      return acc;
    }, new Map()),
  );

  const lessonLabel = (count: number) => t.lessonCount.replace("{n}", String(count));

  return (
    <ModalFrame
      title={t.browse}
      subtitle={t.browseSubtitle}
      closeLabel={t.close}
      onClose={onClose}
      headerAction={
        <button
          type="button"
          onClick={onNewLesson}
          className="inline-flex items-center gap-2 rounded-full bg-(--fmi-blue) px-4 py-2 text-sm font-semibold text-white shadow-sm transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">{t.newLesson}</span>
        </button>
      }
      sizeClass="h-dvh max-h-dvh w-full max-w-full md:h-[46rem] md:max-h-[86vh] md:w-[76rem] md:max-w-[92vw]"
    >
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex max-h-[36vh] w-full shrink-0 flex-col gap-3 border-b border-(--border) bg-(--navbar-gray)/40 p-4 md:max-h-none md:w-80 md:gap-4 md:border-b-0 md:border-r md:p-5">
          <label className="relative block">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--text-500)" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.searchCourses}
              aria-label={t.searchCourses}
              className="w-full rounded-2xl border border-transparent bg-(--fmi-accent) py-2.5 pr-3 pl-10 text-sm text-(--text-900) shadow-sm ring-1 ring-(--border) outline-none transition-[border-color,box-shadow] placeholder:text-(--text-500) focus:border-(--fmi-blue) focus:ring-4 focus:ring-(--fmi-blue)/15"
            />
          </label>
          <div className="editor-scrollbar-hidden flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
            {visibleCourses.length === 0 && <p className="px-3 py-2 text-sm text-(--text-600)">{t.noCourseMatch}</p>}
            {visibleCourses.map((item) => {
              const isActive = item.slug === course;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onCourseChange(item.slug)}
                  aria-pressed={isActive}
                  className={`group flex w-full items-center gap-3 rounded-full p-1.5 pr-3 text-left text-sm transition-colors ${
                    isActive
                      ? "bg-(--fmi-accent) font-semibold text-(--text-900) shadow-sm ring-1 ring-(--border)"
                      : "text-(--text-700) hover:bg-(--navbar-gray-highlight)/60 hover:text-(--text-900)"
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors ${
                      isActive
                        ? "bg-(--fmi-blue) text-white shadow-sm"
                        : "bg-(--navbar-gray) text-(--text-600) group-hover:text-(--text-900)"
                    }`}
                  >
                    {isActive ? (
                      <FolderOpen aria-hidden="true" className="size-4" />
                    ) : (
                      <Folder aria-hidden="true" className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0 truncate">{item.title[language]}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-(--border) px-4 py-4 md:px-9 md:py-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-600)">{t.course}</p>
              <h3 className="truncate text-xl font-semibold tracking-tight">{selected?.title[language]}</h3>
            </div>
            {!loading && !error && lessons.length > 0 && (
              <span className="shrink-0 rounded-full bg-(--navbar-gray) px-3 py-1 text-xs font-semibold text-(--text-700)">
                {lessonLabel(lessons.length)}
              </span>
            )}
          </div>
          <div className="editor-scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-9 md:py-6">
            {loading && (
              <div aria-label={t.loading} role="status" className="flex flex-col gap-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex animate-pulse items-center gap-3 rounded-2xl p-3">
                    <span className="size-10 rounded-xl bg-(--navbar-gray)" />
                    <span className="flex flex-1 flex-col gap-2">
                      <span className="h-3 w-2/5 rounded-full bg-(--navbar-gray)" />
                      <span className="h-2.5 w-3/5 rounded-full bg-(--navbar-gray)/70" />
                    </span>
                  </div>
                ))}
              </div>
            )}
            {error && (
              <div
                role="alert"
                className="flex h-full min-h-60 flex-col items-center justify-center text-center"
              >
                <span className="sr-only">{t.genericError}: {error}</span>
                <svg aria-hidden="true" className="h-24 w-28" viewBox="0 0 112 96" fill="none">
                  <rect x="17" y="13" width="78" height="29" rx="8" fill="var(--fmi-accent)" stroke="var(--border)" strokeWidth="2" />
                  <rect x="25" y="22" width="43" height="4" rx="2" fill="var(--text-500)" opacity=".55" />
                  <rect x="25" y="30" width="29" height="3" rx="1.5" fill="var(--text-500)" opacity=".3" />
                  <circle cx="81" cy="27.5" r="4" fill="#dc2626" />
                  <rect x="17" y="50" width="78" height="29" rx="8" fill="var(--fmi-accent)" stroke="var(--border)" strokeWidth="2" />
                  <rect x="25" y="59" width="43" height="4" rx="2" fill="var(--text-500)" opacity=".55" />
                  <rect x="25" y="67" width="29" height="3" rx="1.5" fill="var(--text-500)" opacity=".3" />
                  <circle cx="81" cy="64.5" r="4" fill="var(--navbar-gray-highlight)" stroke="var(--border)" strokeWidth="1.5" />
                </svg>
                <p className="mt-4 text-sm font-medium text-(--text-700)">
                  {serverErrorStatus !== null ? t.internalError : t.genericError}
                </p>
              </div>
            )}
            {!loading && !error && lessons.length === 0 && !readme && (
              <div className="flex h-full min-h-60 flex-col items-center justify-center gap-4 text-center">
                <span className="grid size-14 place-items-center rounded-3xl bg-(--navbar-gray) text-(--text-600)">
                  <FileText aria-hidden="true" className="size-6" />
                </span>
                <p className="max-w-xs text-sm text-(--text-600)">{t.noLessons}</p>
                <button
                  type="button"
                  onClick={onNewLesson}
                  className="inline-flex items-center gap-2 rounded-full bg-(--fmi-blue) px-4 py-2 text-sm font-semibold text-white transition-[filter] hover:brightness-110"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  {t.newLesson}
                </button>
              </div>
            )}
            {readme && (
              <button
                type="button"
                onClick={() => onOpenLesson(readme)}
                title={t.courseOverview}
                className="group relative mb-7 flex w-28 flex-col items-center gap-2 rounded-2xl border border-(--border) bg-(--navbar-gray)/40 px-2 pb-3 pt-4 text-center transition-[background-color,border-color,box-shadow] hover:border-(--fmi-blue)/40 hover:bg-(--navbar-gray) hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
              >
                <span className="absolute right-1.5 top-1.5 rounded-full bg-(--navbar-gray) px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase text-(--text-600) group-hover:bg-(--fmi-accent)">
                  {readme.language}
                </span>
                <LessonFileIcon readme />
                <span className="w-full truncate text-xs font-medium text-(--text-900)">README.md</span>
              </button>
            )}
            {groups.map(([category, items]) => (
              <div key={category} className="mb-8 last:mb-0">
                <h4 className="mb-2 flex items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wide text-(--text-600)">
                  {category}
                  <span className="rounded-full bg-(--navbar-gray) px-2 py-0.5 text-[0.65rem] tabular-nums">{items.length}</span>
                </h4>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
                  {items.map((lesson) => (
                    <button
                      key={lesson.slug}
                      type="button"
                      title={lesson.description || lesson.title}
                      onClick={() => onOpenLesson(lesson)}
                      className="group relative flex flex-col items-center gap-2 rounded-2xl border border-(--border) bg-(--navbar-gray)/40 px-2 pb-3 pt-4 text-center transition-[background-color,border-color,box-shadow] hover:border-(--fmi-blue)/40 hover:bg-(--navbar-gray) hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
                    >
                      <span className="absolute right-1.5 top-1.5 rounded-full bg-(--navbar-gray) px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase text-(--text-600) group-hover:bg-(--fmi-accent)">
                        {lesson.language}
                      </span>
                      <LessonFileIcon />
                      <span className="line-clamp-2 w-full break-words text-xs font-medium leading-snug text-(--text-900)">{lesson.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ModalFrame>
  );
}

function ModeButton({
  current,
  value,
  onSelect,
  icon: Icon,
  label,
}: {
  current: "edit" | "preview";
  value: "edit" | "preview";
  onSelect: (value: "edit" | "preview") => void;
  icon: LucideIcon;
  label: string;
}) {
  const isActive = current === value;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={isActive}
      className={`inline-flex items-center gap-1.5 rounded-4xl px-4 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-(--navbar-gray-highlight) text-(--text-900) shadow-sm"
          : "text-(--text-600) hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
      }`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </button>
  );
}

type LessonType = "material-description" | "simple";
type SettingsSection = "course" | "basics" | "metadata" | "summary";

function NewLessonModal({
  language,
  initialCourse,
  onClose,
  onCreated,
}: {
  language: Language;
  initialCourse: string;
  onClose: () => void;
  onCreated: (lesson: ApiLesson) => void;
}) {
  const t = dictionaries[language].lessonEditor;
  const [section, setSection] = useState<SettingsSection>("course");
  const [title, setTitle] = useState("");
  const [lessonType, setLessonType] = useState<LessonType>("simple");
  const [lessonLanguage, setLessonLanguage] = useState<Language>(language);
  const [courseSlug, setCourseSlug] = useState(initialCourse);
  const [category, setCategory] = useState<string>(t.general);
  const [description, setDescription] = useState("");
  const [courseSearch, setCourseSearch] = useState("");
  const [autoTranslate, setAutoTranslate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const canCreate = title.trim().length > 0 && courseSlug.length > 0 && !submitting;

  const submit = async () => {
    if (!canCreate) return;
    const input: NewLessonInput = {
      course_slug: courseSlug,
      title: title.trim(),
      language: lessonLanguage,
      category: category.trim() || t.general,
      description: description.trim(),
    };
    setSubmitting(true);
    setError(null);
    try {
      onCreated(await createLesson(input));
    } catch (err) {
      if (err instanceof LessonApiError && err.status === 409) setError(t.duplicate);
      else if (err instanceof LessonApiError && err.status === 404) setError(t.courseMissing);
      else setError(errorMessage(err, t.genericError));
    } finally {
      setSubmitting(false);
    }
  };

  const sections: SettingsSection[] = ["course", "basics", "metadata", "summary"];
  const stepLabels = { course: t.course, basics: t.stepBasics, metadata: t.details, summary: t.stepReview };
  const modalTitle =
    section === "course"
      ? t.courseStageTitle
      : section === "basics"
        ? t.basicsStageTitle
        : section === "metadata"
          ? t.metadataStageTitle
          : t.summaryStageTitle;
  const canAdvance =
    section === "course"
      ? courseSlug.length > 0
      : section === "basics"
        ? title.trim().length > 0
        : section === "summary"
          ? canCreate
          : true;
  const filteredCourses = courses.filter((course) =>
    [course.title.en, course.title.ro].some((name) =>
      name.toLowerCase().includes(courseSearch.trim().toLowerCase()),
    ),
  );
  const courseGroups = Array.from(
    filteredCourses.reduce<Map<string, (typeof courses)[number][]>>((groups, course) => {
      const group = [course.academicYear, course.semester].filter(Boolean).join(" · ") || t.general;
      groups.set(group, [...(groups.get(group) ?? []), course]);
      return groups;
    }, new Map()),
  );
  const art =
    section === "course"
      ? { title: t.courseArtTitle, hint: t.courseArtHint }
      : section === "basics"
        ? { title: t.basicsArtTitle, hint: t.basicsArtHint }
        : section === "metadata"
          ? { title: t.metadataArtTitle, hint: t.metadataArtHint }
          : { title: t.summaryArtTitle, hint: t.summaryArtHint };
  const selectedCourse = courses.find((course) => course.slug === courseSlug);
  const lessonTypeLabel =
    lessonType === "simple" ? t.simpleLesson : t.materialDescriptionLesson;
  const advance = () => {
    if (section !== "summary") {
      setSection(sections[sections.indexOf(section) + 1]);
      return;
    }
    void submit();
  };

  return (
    <ModalFrame
      title={modalTitle}
      subtitle={`${sections.indexOf(section) + 1} / ${sections.length}`}
      closeLabel={t.close}
      onClose={onClose}
      onSubmit={advance}
      sizeClass="h-dvh max-h-dvh w-full max-w-full md:h-[42rem] md:max-h-[88vh] md:w-[60rem] md:max-w-[92vw]"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p role="alert" className="min-h-5 min-w-0 flex-1 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                section === "course" ? onClose() : setSection(sections[sections.indexOf(section) - 1])
              }
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-(--text-700) transition-colors hover:bg-(--navbar-gray)"
            >
              {section !== "course" && <ArrowLeft aria-hidden="true" className="size-4" />}
              {section === "course" ? t.cancel : t.back}
            </button>
            <button
              type="submit"
              disabled={!canAdvance || submitting}
              className="inline-flex items-center gap-2 rounded-full bg-(--fmi-blue) px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-[filter,scale,opacity] hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100"
            >
              {section === "summary" ? (submitting ? t.creating : t.create) : t.next}
              {section === "summary" ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <ChevronRight aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </div>
      }
    >
      <div key={section} className="hero-fade editor-scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-7">
        <div className="relative isolate mb-7 flex flex-col gap-5 overflow-hidden rounded-3xl bg-(--fmi-blue) px-6 py-5 text-white">
          <span aria-hidden="true" className="pointer-events-none absolute -right-7 -top-14 -z-10 size-44 rounded-full border-[22px] border-white/10" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-20 -z-10 size-36 rounded-full border border-white/15" />
          <span className="min-w-0">
            <span className="block text-base font-semibold">{art.title}</span>
            <span className="mt-1 block max-w-sm text-sm leading-5 text-white/75">{art.hint}</span>
          </span>
          <ol aria-label={t.lessonSteps} className="flex items-center">
            {sections.map((step, index) => {
              const current = sections.indexOf(section);
              const done = index < current;
              const active = index === current;
              return (
                <li key={step} className={`flex items-center ${index < sections.length - 1 ? "flex-1" : ""}`}>
                  <button
                    type="button"
                    disabled={index > current}
                    onClick={() => setSection(step)}
                    aria-current={active ? "step" : undefined}
                    className="group flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default"
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${
                        active
                          ? "bg-white text-(--fmi-blue) shadow-sm ring-4 ring-white/25"
                          : done
                            ? "bg-white/25 text-white"
                            : "bg-white/10 text-white/60"
                      }`}
                    >
                      {done ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : index + 1}
                    </span>
                    <span className={`hidden text-sm sm:block ${active ? "font-semibold text-white" : "text-white/70"}`}>
                      {stepLabels[step]}
                    </span>
                  </button>
                  {index < sections.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`mx-3 h-0.5 flex-1 rounded-full transition-colors ${done ? "bg-white/60" : "bg-white/20"}`}
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {section === "course" && (
          <div className="flex flex-col gap-4">
            <label className="relative block">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-(--text-500)" />
              <input
                value={courseSearch}
                onChange={(event) => setCourseSearch(event.target.value)}
                placeholder={t.searchCourses}
                aria-label={t.searchCourses}
                className={`${fieldClass} pl-11`}
              />
            </label>
            <nav
              aria-label={t.course}
              className="editor-scrollbar-hidden max-h-72 overflow-y-auto rounded-3xl bg-(--navbar-gray)/60 p-3"
            >
              {courseGroups.length === 0 && (
                <p className="px-2 py-3 text-sm text-(--text-600)">{t.noCourseMatch}</p>
              )}
              {courseGroups.map(([group, groupCourses]) => (
                <div key={group} className="mb-4 last:mb-0">
                  <h3 className="mb-2 px-2 text-[0.65rem] font-semibold uppercase tracking-wider text-(--text-600)">
                    {group}
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {groupCourses.map((course) => {
                      const isSelected = course.slug === courseSlug;
                      return (
                        <button
                          key={course.slug}
                          type="button"
                          onClick={() => setCourseSlug(course.slug)}
                          aria-pressed={isSelected}
                          className={`flex min-h-24 min-w-0 flex-col items-start rounded-2xl border-2 p-3 text-left transition-[border-color,background-color,box-shadow] ${
                            isSelected
                              ? "border-(--fmi-blue) bg-(--fmi-accent) font-medium text-(--text-900) shadow-sm"
                              : "border-transparent bg-(--fmi-accent)/60 text-(--text-800) hover:bg-(--fmi-accent) hover:shadow-sm"
                          }`}
                        >
                          <span className="flex w-full items-center justify-between gap-2">
                            <span
                              className={`grid size-8 place-items-center rounded-xl transition-colors ${
                                isSelected ? "bg-(--fmi-blue) text-white" : "bg-(--navbar-gray) text-(--text-600)"
                              }`}
                            >
                              {isSelected ? (
                                <FolderOpen aria-hidden="true" className="size-4" />
                              ) : (
                                <Folder aria-hidden="true" className="size-4" />
                              )}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`grid size-5 place-items-center rounded-full bg-(--fmi-blue) text-white transition-all ${
                                isSelected ? "scale-100" : "scale-50 opacity-0"
                              }`}
                            >
                              <Check className="size-3" strokeWidth={3} />
                            </span>
                          </span>
                          <span className="mt-2 block w-full truncate text-sm font-medium">
                            {course.title[language]}
                          </span>
                          <span className="mt-0.5 block w-full truncate text-xs text-(--text-600)">
                            {course.category[language]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        )}

        {section === "basics" && (
          <div className="flex flex-col gap-6">
            <SettingRow label={t.title}>
              <input
                autoFocus
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t.titlePlaceholder}
                className={fieldClass}
              />
            </SettingRow>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--text-600)">
                {t.lessonType}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  {
                    value: "material-description",
                    label: t.materialDescriptionLesson,
                    hint: t.materialDescriptionLessonHint,
                  },
                  {
                    value: "simple",
                    label: t.simpleLesson,
                    hint: t.simpleLessonHint,
                  },
                ] as const).map((type) => {
                  const isSelected = lessonType === type.value;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setLessonType(type.value)}
                      aria-pressed={isSelected}
                      className={`relative flex min-h-40 flex-col items-start rounded-3xl border-2 p-4 text-left transition-[border-color,background-color] ${
                        isSelected
                          ? "border-(--fmi-blue) bg-(--navbar-gray)"
                          : "border-transparent bg-(--navbar-gray) hover:border-(--border)"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-(--fmi-blue) text-white transition-all ${
                          isSelected ? "scale-100" : "scale-50 opacity-0"
                        }`}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-16 w-full flex-col justify-center gap-2 rounded-2xl bg-(--fmi-accent) px-3 shadow-sm"
                      >
                        <span className="h-2 w-2/5 rounded-full bg-(--text-500)/30" />
                        {type.value === "material-description" ? (
                          <>
                            <span className="h-1.5 w-full rounded-full bg-(--text-500)/15" />
                            <span className="h-1.5 w-4/5 rounded-full bg-(--text-500)/15" />
                            <span className="h-1.5 w-3/5 rounded-full bg-(--text-500)/15" />
                          </>
                        ) : (
                          <span className="grid grid-cols-3 gap-2">
                            <span className="h-5 rounded-md bg-(--navbar-gray)" />
                            <span className="h-5 rounded-md bg-(--navbar-gray)" />
                            <span className="h-5 rounded-md bg-(--navbar-gray)" />
                          </span>
                        )}
                      </span>
                      <span className="mt-3 text-sm font-semibold text-(--text-900)">{type.label}</span>
                      <span className="mt-1 text-xs leading-5 text-(--text-600)">{type.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === "metadata" && (
          <div className="flex flex-col gap-6">
            <SettingRow label={t.language}>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["ro", "en"] as const).map((code) => {
                  const isSelected = lessonLanguage === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLessonLanguage(code)}
                      aria-pressed={isSelected}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-[border-color] ${
                        isSelected
                          ? "border-(--fmi-blue) bg-(--navbar-gray)"
                          : "border-transparent bg-(--navbar-gray) hover:border-(--border)"
                      }`}
                    >
                      <span
                        className={`grid size-9 place-items-center rounded-xl text-xs font-bold uppercase transition-colors ${
                          isSelected ? "bg-(--fmi-blue) text-white" : "bg-(--fmi-accent) text-(--text-600)"
                        }`}
                      >
                        {code}
                      </span>
                      <span className="flex-1 text-sm font-medium">{code === "ro" ? "Română" : "English"}</span>
                      <span
                        aria-hidden="true"
                        className={`grid size-5 place-items-center rounded-full bg-(--fmi-blue) text-white transition-all ${
                          isSelected ? "scale-100" : "scale-50 opacity-0"
                        }`}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </SettingRow>
            <SettingRow label={t.category}>
              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={fieldClass}
              />
            </SettingRow>
            <SettingRow label={t.description}>
              <textarea
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t.descriptionPlaceholder}
                className={`${fieldClass} resize-none`}
              />
            </SettingRow>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-(--navbar-gray) p-4">
              <input
                type="checkbox"
                checked={autoTranslate}
                onChange={(event) => setAutoTranslate(event.target.checked)}
                className="mt-0.5 size-4 accent-(--fmi-blue)"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-(--text-900)">{t.autoTranslate}</span>
                <span className="mt-0.5 block text-xs text-(--text-600)">{t.autoTranslateHint}</span>
              </span>
            </label>
          </div>
        )}

        {section === "summary" && (
          <div className="space-y-4">
            <h3 className="mb-4 text-sm font-semibold text-(--text-900)">{t.review}</h3>
            <div className="flex items-center gap-4 rounded-3xl bg-(--navbar-gray) p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-(--fmi-blue) text-white shadow-sm">
                <FolderOpen aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-(--text-600)">{t.course}</p>
                <p className="truncate text-base font-semibold text-(--text-900)">
                  {selectedCourse?.title[language] ?? courseSlug}
                </p>
              </div>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
              <SummaryItem label={t.title} value={title.trim()} />
              <SummaryItem label={t.lessonType} value={lessonTypeLabel} />
              <SummaryItem label={t.language} value={lessonLanguage.toUpperCase()} />
              <SummaryItem label={t.category} value={category.trim() || t.general} />
              <SummaryItem label={t.autoTranslate} value={autoTranslate ? t.enabled : t.disabled} />
            </dl>
            <div className="rounded-2xl border border-(--border) p-4">
              <p className="text-xs font-medium text-(--text-600)">{t.description}</p>
              <p className="mt-1 text-sm leading-6 text-(--text-900)">
                {description.trim() || t.summaryDescriptionEmpty}
              </p>
            </div>
          </div>
        )}
      </div>
    </ModalFrame>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-(--navbar-gray) p-4">
      <dt className="text-xs font-medium text-(--text-600)">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-(--text-900)">{value}</dd>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-(--text-600)">{label}</span>
      {children}
    </div>
  );
}
