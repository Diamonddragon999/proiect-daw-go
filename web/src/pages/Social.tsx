import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Search,
  Sparkles,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import BackgroundArtwork from "@/components/BackgroundArtwork";
import SocialDesktopCommunity from "@/components/SocialDesktopCommunity";
import studyActivityArt from "@/assets/study-activity-art.png";
import { Link, useParams } from "react-router-dom";
import { dictionaries, isLanguage } from "@/i18n";

type PersonId = "mira" | "alex" | "david" | "ana";

type Tab = "discover" | "following" | "requests";

const people: { id: PersonId; name: string; initials: string; lessons: number; followers: number; color: string }[] = [
  {
    id: "mira",
    name: "Mira Ionescu",
    initials: "MI",
    lessons: 18,
    followers: 124,
    color: "bg-(--navbar-gray-highlight) text-(--text-700)",
  },
  {
    id: "alex",
    name: "Alex Morgan",
    initials: "AM",
    lessons: 24,
    followers: 98,
    color: "bg-(--navbar-gray-highlight) text-(--text-700)",
  },
  {
    id: "david",
    name: "David Pop",
    initials: "DP",
    lessons: 12,
    followers: 76,
    color: "bg-(--navbar-gray-highlight) text-(--text-700)",
  },
  {
    id: "ana",
    name: "Ana Marinescu",
    initials: "AM",
    lessons: 9,
    followers: 61,
    color: "bg-(--navbar-gray-highlight) text-(--text-700)",
  },
];

const initialFollowing = new Set(["alex", "mira"]);
const initialRequests = new Set(["diana", "rares"]);

export default function Social() {
  const { lang } = useParams();
  const language = isLanguage(lang) ? lang : "en";
  const [tab, setTab] = useState<Tab>("discover");
  const [query, setQuery] = useState("");
  const [following, setFollowing] = useState(initialFollowing);
  const [requests, setRequests] = useState(initialRequests);

  const copy = dictionaries[language].social;

  const visiblePeople = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return people.filter((person) => {
      const matchesTab = tab !== "following" || following.has(person.id);
      const matchesQuery =
        !normalized ||
        `${person.name} ${copy.people[person.id].course} ${copy.people[person.id].bio}`.toLocaleLowerCase().includes(normalized);
      return matchesTab && matchesQuery;
    });
  }, [copy, following, query, tab]);

  const toggleFollow = (id: string) => {
    setFollowing((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resolveRequest = (id: string) => {
    setRequests((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  };

  return (
    <main className="min-h-screen w-full bg-(--background) px-2 py-4 md:h-screen md:overflow-hidden">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-6 px-1 md:hidden">
        <header className="px-2 pt-2">
          <h1 className="text-center text-5xl font-semibold tracking-tight text-(--text-900)">
            {copy.community_title}
          </h1>
        </header>

        <section aria-labelledby="mobile-friends-title" className="min-w-0">
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 id="mobile-friends-title" className="text-xl font-semibold">{copy.friends}</h2>
            <span className="text-xs text-(--text-500)">{following.size} {copy.friends_count}</span>
          </div>
          <div className="editor-scrollbar-hidden flex gap-4 overflow-x-auto px-2 pb-2">
            <button
              className="flex w-16 shrink-0 flex-col items-center gap-2 text-center"
              onClick={() => setTab("discover")}
              type="button"
            >
              <span className="grid size-14 place-items-center rounded-full bg-(--fmi-blue) text-(--text-white-900) shadow-sm">
                <UserPlus aria-hidden="true" className="size-6" />
              </span>
              <span className="w-full text-xs font-medium leading-4 text-(--text-800)">{copy.add_friend}</span>
            </button>
            {people.filter((person) => following.has(person.id)).map((person) => (
              <div
                className="flex w-16 shrink-0 flex-col items-center gap-2 text-center"
                key={person.id}
              >
                <span className="grid size-14 place-items-center rounded-full bg-(--fmi-accent) text-sm font-bold text-(--text-900)">
                  {person.initials}
                </span>
                <span className="w-full truncate text-xs font-medium text-(--text-800)">{person.name.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="mobile-study-group-heading">
          <h2 id="mobile-study-group-heading" className="mb-2 px-2 text-xl font-bold text-(--text-900)">{copy.study_group}</h2>
          <article className="relative rounded-3xl border border-(--border) bg-(--fmi-accent) p-4 shadow-sm">
            <h3 id="mobile-group-title" className="mt-1 pr-12 text-lg font-bold">{copy.group_name}</h3>
            <Link aria-label={copy.view_group} className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-(--navbar-gray) text-(--text-600) transition hover:bg-(--navbar-gray-highlight)" to={`/${language}/courses`}>
              <ArrowUpRight aria-hidden="true" className="size-5" />
            </Link>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex -space-x-2">
                {people.slice(0, 3).map((person) => (
                  <span className="grid size-8 place-items-center rounded-full border-2 border-(--fmi-accent) bg-(--navbar-gray-highlight) text-[10px] font-bold text-(--text-700)" key={person.id}>
                    {person.initials}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </section>

        <section aria-labelledby="mobile-activity-title">
          <div className="mb-2 flex items-center justify-between px-2">
            <h2 id="mobile-activity-title" className="text-xl font-semibold">{copy.activity_title}</h2>
            <Clock3 aria-hidden="true" className="size-4 text-(--text-500)" />
          </div>
          <div className="flex flex-col gap-2">
            {[
              { initials: "AM", name: "Alex Morgan", time: copy.firstTime, action: copy.activity, lesson: copy.firstLesson, tags: copy.first_tags },
              { initials: "MI", name: "Mira Ionescu", time: copy.secondTime, action: copy.shared, lesson: copy.secondLesson, tags: copy.second_tags },
            ].map((item) => (
              <article className="overflow-hidden rounded-3xl border border-(--border) bg-(--fmi-accent) p-2 shadow-md" key={item.name}>
                <div className="flex items-center gap-3 py-2">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--navbar-gray-highlight) text-xs font-bold text-(--text-700)">{item.initials}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold leading-5 text-(--text-900)">{item.name}</h3>
                  </div>
                  <p className="shrink-0 text-xs text-(--text-500)">{item.time}</p>
                </div>
                <div className="relative aspect-[1.25] overflow-hidden rounded-2xl">
                  <img alt={copy.activity_image_alt} className="size-full object-cover" src={studyActivityArt} />
                  <div className="social-image-overlay absolute inset-x-0 bottom-0 px-4 pb-4 pt-20">
                    <p className="text-lg font-bold leading-6">{item.action}</p>
                    <p className="mt-1 text-sm leading-5 text-(--text-white-900)">{item.lesson}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span className="rounded-full bg-(--fmi-accent) px-3 py-1 text-xs font-medium text-(--text-800)" key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <SocialDesktopCommunity
        friends={people.filter((person) => following.has(person.id))}
        language={language}
        text={copy}
        onAddFriend={() => setTab("discover")}
      />
      <div className="hidden">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-4">
        <section className="relative isolate overflow-hidden rounded-4xl bg-(--fmi-blue) p-6 text-(--text-white-900) shadow-xl sm:p-8 lg:p-10">
          <BackgroundArtwork variant="social-rings" />
          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-(--text-white-900)">
                {copy.eyebrow}
              </p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{copy.title}</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-(--text-white-900) sm:text-base">
                {copy.subtitle}
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-(--fmi-accent) px-3 py-1.5 text-xs font-medium text-(--text-white-900)">
                <Sparkles aria-hidden="true" className="size-3.5" />
                {copy.demo}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:flex">
              <div className="rounded-3xl bg-(--fmi-accent) px-5 py-3 backdrop-blur-sm">
                <span className="block text-2xl font-bold">{following.size}</span>
                <span className="text-xs text-(--text-white-900)">{copy.following}</span>
              </div>
              <div className="rounded-3xl bg-(--fmi-accent) px-5 py-3 backdrop-blur-sm">
                <span className="block text-2xl font-bold">{requests.size}</span>
                <span className="text-xs text-(--text-white-900)">{copy.requests}</span>
              </div>
            </div>
          </div>
        </section>

        <p className="px-2 text-xs leading-5 text-(--text-600)">{copy.demoDetail}</p>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(20rem,0.7fr)]">
          <section className="min-w-0 rounded-4xl border border-(--border) bg-(--fmi-accent) p-4 shadow-md sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div
                aria-label={copy.sections_label}
                className="flex min-w-0 flex-wrap gap-1 rounded-3xl bg-(--navbar-gray) p-1.5"
                role="group"
              >
                {(["discover", "following", "requests"] as Tab[]).map((item) => (
                  <button
                    aria-pressed={tab === item}
                    className={`rounded-2xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue) sm:px-4 ${
                      tab === item
                        ? "bg-(--fmi-accent) text-(--text-900) shadow-sm"
                        : "text-(--text-600) hover:text-(--text-900)"
                    }`}
                    key={item}
                    onClick={() => setTab(item)}
                    type="button"
                  >
                    {copy[item]}
                    {item === "requests" && requests.size > 0 && (
                      <span className="ml-2 rounded-full bg-(--fmi-blue) px-1.5 py-0.5 text-[10px] text-(--text-white-900)">
                        {requests.size}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {tab !== "requests" && (
                <label className="relative block w-full sm:max-w-xs">
                  <span className="sr-only">{copy.search}</span>
                  <Search
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-(--text-500)"
                  />
                  <input
                    className="h-11 w-full rounded-3xl border border-(--border) bg-(--background) pl-10 pr-4 text-sm text-(--text-900) outline-none placeholder:text-(--text-500) focus:border-(--fmi-light-blue) focus:ring-2 focus:ring-(--fmi-light-blue)/30"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={copy.search}
                    type="search"
                    value={query}
                  />
                </label>
              )}
            </div>

            {tab === "requests" ? (
              <div className="pt-7">
                <h2 className="text-xl font-semibold">{copy.requestsTitle}</h2>
                <p className="mt-1 text-sm text-(--text-600)">{copy.requestsHint}</p>
                {requests.size ? (
                  <div className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
                    {[["diana", "Diana Pavel", "DP"], ["rares", "Rares Stoica", "RS"]]
                      .filter(([id]) => requests.has(id))
                      .map(([id, name, initials]) => (
                        <article
                          className="flex min-w-0 flex-wrap items-center gap-3 rounded-3xl border border-(--border) bg-(--background) p-4"
                          key={id}
                        >
                          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--navbar-gray-highlight) text-sm font-bold">
                            {initials}
                          </span>
                          <div className="min-w-24 flex-1">
                            <h3 className="truncate font-semibold">{name}</h3>
                            <p className="text-xs text-(--text-500)">
                              {copy.request_wants}
                            </p>
                          </div>
                          <button
                            aria-label={`${copy.accept} ${name}`}
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-(--fmi-blue) text-(--text-white-900) transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
                            onClick={() => resolveRequest(id)}
                            title={copy.accept}
                            type="button"
                          >
                            <Check aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            aria-label={`${copy.decline} ${name}`}
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-(--navbar-gray) text-(--text-600) transition hover:bg-(--navbar-gray-highlight) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)"
                            onClick={() => resolveRequest(id)}
                            title={copy.decline}
                            type="button"
                          >
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </article>
                      ))}
                  </div>
                ) : (
                  <div className="mt-6 grid min-h-48 place-items-center rounded-3xl bg-(--navbar-gray) text-center text-sm text-(--text-600)">
                    <div>
                      <Check aria-hidden="true" className="mx-auto mb-3 size-6" />
                      {copy.emptyRequests}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="mb-4 mt-7 flex items-center justify-between">
                  <h2 className="text-xl font-semibold">
                    {tab === "following" ? copy.following : copy.suggestions}
                  </h2>
                  <span className="flex items-center gap-2 text-xs text-(--text-500)">
                    <UsersRound aria-hidden="true" className="size-4" />
                    {visiblePeople.length} {visiblePeople.length === 1 ? copy.person : copy.results}
                  </span>
                </div>
                {visiblePeople.length ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
                    {visiblePeople.map((person) => {
                      const isFollowing = following.has(person.id);
                      return (
                        <article
                          className="group flex flex-col rounded-3xl border border-(--border) bg-(--background) p-5 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none"
                          key={person.id}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`grid size-12 shrink-0 place-items-center rounded-full text-sm font-bold ${person.color}`}
                            >
                              {person.initials}
                            </span>
                            <div className="min-w-0 flex-1">
                              <h3 className="truncate font-semibold">{person.name}</h3>
                              <p className="truncate text-xs text-(--text-500)">{copy.people[person.id].course}</p>
                            </div>
                          </div>
                          <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-(--text-600)">
                            {copy.people[person.id].bio}
                          </p>
                          <div className="mt-4 flex items-center gap-4 text-xs text-(--text-500)">
                            <span><strong className="text-(--text-800)">{person.lessons}</strong> {copy.lessons}</span>
                            <span><strong className="text-(--text-800)">{person.followers}</strong> {copy.followers}</span>
                          </div>
                          <button
                            aria-pressed={isFollowing}
                            aria-label={`${isFollowing ? copy.followingAction : copy.follow}: ${person.name}`}
                            className={`mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue) ${
                              isFollowing
                                ? "bg-(--navbar-gray) text-(--text-800) hover:bg-(--navbar-gray-highlight)"
                                : "bg-(--fmi-blue) text-(--text-white-900) hover:brightness-110"
                            }`}
                            onClick={() => toggleFollow(person.id)}
                            type="button"
                          >
                            {isFollowing ? <Check aria-hidden="true" className="size-4" /> : <UserPlus aria-hidden="true" className="size-4" />}
                            {isFollowing ? copy.followingAction : copy.follow}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-52 flex-col items-center justify-center gap-3 rounded-3xl bg-(--navbar-gray) px-6 text-center text-sm text-(--text-600)" role="status">
                    <UsersRound aria-hidden="true" className="size-6 text-(--text-500)" />
                    <p>{query.trim() ? copy.noResults : copy.noFollowing}</p>
                    {query.trim() && (
                      <button className="font-semibold text-(--text-900) underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--fmi-light-blue)" onClick={() => setQuery("")} type="button">
                        {copy.clearSearch}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          <aside className="flex min-w-0 flex-col gap-4">
            <section className="rounded-4xl bg-(--fmi-blue) p-5 text-(--text-white-900) shadow-xl">
              <div className="flex items-center gap-2 text-(--text-white-900)">
                <Sparkles aria-hidden="true" className="size-4" />
                <span className="text-xs font-semibold tracking-[0.14em]">{copy.feed}</span>
              </div>
              <div className="mt-6 flex flex-col gap-5">
                <article>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-(--fmi-accent) text-xs font-bold">AM</span>
                    <div>
                      <h3 className="text-sm font-semibold">Alex Morgan</h3>
                      <p className="text-xs text-(--text-white-900)">{copy.firstTime}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-(--text-white-900)">
                    <strong>Alex</strong> {copy.activity} ·{" "}
                    <span className="text-(--text-white-900)">{copy.firstLesson}</span>
                  </p>
                </article>
                <div className="h-px bg-(--fmi-accent)" />
                <article>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-(--fmi-accent) text-xs font-bold">MI</span>
                    <div>
                      <h3 className="text-sm font-semibold">Mira Ionescu</h3>
                      <p className="text-xs text-(--text-white-900)">{copy.secondTime}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-(--text-white-900)">
                    <strong>Mira</strong> {copy.shared} ·{" "}
                    <span className="text-(--text-white-900)">{copy.secondLesson}</span>
                  </p>
                </article>
              </div>
            </section>

            <section className="rounded-4xl border border-(--border) bg-(--fmi-accent) p-5 shadow-md">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{copy.latest}</h2>
                <Clock3 aria-hidden="true" className="size-4 text-(--text-500)" />
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-3xl bg-(--navbar-gray) p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-(--fmi-accent) text-(--fmi-blue)">
                  <BookOpen aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{copy.group_name}</p>
                  <p className="mt-1 text-xs text-(--text-500)">
                    {copy.learning_now}
                  </p>
                </div>
              </div>
              <Link
                className="mt-4 flex items-center justify-between rounded-2xl px-1 py-2 text-sm font-semibold text-(--text-800) transition hover:text-(--fmi-blue)"
                to={`/${language}/courses`}
              >
                {copy.explore}
                <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            </section>
          </aside>
        </div>
      </div>
      </div>
    </main>
  );
}
