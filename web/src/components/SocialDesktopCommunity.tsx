import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import studyActivityArt from "@/assets/study-activity-art.png";

type SocialFriend = {
  id: string;
  name: string;
  initials: string;
};

type SocialDesktopCommunityProps = {
  friends: SocialFriend[];
  language: string;
  ro: boolean;
  onAddFriend: () => void;
};

export default function SocialDesktopCommunity({
  friends,
  language,
  ro,
  onAddFriend,
}: SocialDesktopCommunityProps) {
  const activity = ro
    ? [
        { name: "Alex Morgan", initials: "AM", time: "acum 2 ore", action: "a terminat o lecție", lesson: "Normalizare și dependențe", tags: ["algoritmi", "studiu"] },
        { name: "Mira Ionescu", initials: "MI", time: "acum 5 ore", action: "a publicat o lecție nouă", lesson: "Un ghid vizual pentru sortarea prin interclasare", tags: ["lecție nouă", "învățare"] },
      ]
    : [
        { name: "Alex Morgan", initials: "AM", time: "2 hours ago", action: "completed a lesson", lesson: "Normalisation and dependencies", tags: ["algorithms", "study session"] },
        { name: "Mira Ionescu", initials: "MI", time: "5 hours ago", action: "published a new lesson", lesson: "A visual guide to merge sort", tags: ["new lesson", "learning"] },
      ];

  return (
    <div className="mx-auto hidden h-full w-full max-w-[1500px] flex-col gap-6 overflow-hidden px-1 md:flex">
      <header className="shrink-0 px-2 pt-2">
        <h1 className="text-center text-5xl font-semibold tracking-tight text-(--text-900)">
          {ro ? "Comunitatea ta" : "Your community"}
        </h1>
      </header>

      <div className="grid min-h-0 flex-1 gap-8 md:grid-cols-[minmax(0,1.8fr)_minmax(16rem,0.75fr)]">
        <section aria-labelledby="desktop-activity-title" className="flex min-h-0 flex-col">
          <h2 id="desktop-activity-title" className="mb-4 px-2 text-2xl font-semibold">{ro ? "Activitate" : "Activity"}</h2>
          <div className="editor-scrollbar-hidden min-h-0 flex-1 grid grid-cols-1 items-start gap-5 overflow-y-auto overscroll-contain pr-2 xl:grid-cols-2">
            {activity.map((item) => (
              <article className="overflow-hidden rounded-3xl border border-(--border) bg-(--fmi-accent) p-2 shadow-md" key={item.name}>
                <div className="flex items-center gap-3 py-2">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--navbar-gray-highlight) text-xs font-bold text-(--text-700)">
                    {item.initials}
                  </span>
                  <h3 className="min-w-0 flex-1 truncate font-semibold leading-5 text-(--text-900)">{item.name}</h3>
                  <p className="shrink-0 text-xs text-(--text-500)">{item.time}</p>
                </div>
                <div className="relative aspect-[1.25] overflow-hidden rounded-2xl">
                  <img
                    alt={ro ? "Ilustrație cu un birou de studiu la apus" : "Illustration of a study desk at sunset"}
                    className="size-full object-cover"
                    src={studyActivityArt}
                  />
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
        <aside className="sticky top-4 flex self-start flex-col gap-8">
          <section aria-labelledby="desktop-friends-title">
            <div className="mb-4 flex items-center justify-between px-2">
              <h2 id="desktop-friends-title" className="text-2xl font-semibold">{ro ? "Prieteni" : "Friends"}</h2>
              <span className="text-sm text-(--text-500)">{friends.length} {ro ? "prieteni" : "friends"}</span>
            </div>
            <div className="flex flex-wrap gap-5 px-2">
              <button
                className="flex w-20 flex-col items-center gap-2 text-center"
                onClick={onAddFriend}
                type="button"
              >
                <span className="grid size-16 place-items-center rounded-full bg-(--fmi-blue) text-3xl font-light leading-none text-(--text-white-900) shadow-sm">+</span>
                <span className="w-full text-sm font-medium leading-4 text-(--text-800)">{ro ? "Adaugă prieten" : "Add friend"}</span>
              </button>
              {friends.map((friend) => (
                <div className="flex w-20 flex-col items-center gap-2 text-center" key={friend.id}>
                  <span className="grid size-16 place-items-center rounded-full bg-(--fmi-accent) text-base font-bold text-(--text-900)">
                    {friend.initials}
                  </span>
                  <span className="w-full truncate text-sm font-medium text-(--text-800)">{friend.name.split(" ")[0]}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="desktop-group-title">
            <h2 id="desktop-group-title" className="mb-4 px-2 text-2xl font-semibold">{ro ? "Grup de studiu" : "Study group"}</h2>
            <article className="relative rounded-3xl border border-(--border) bg-(--fmi-accent) p-6 shadow-sm">
              <h3 className="pr-14 text-xl font-bold">{ro ? "Algoritmi avansați" : "Advanced algorithms"}</h3>
              <Link
                aria-label={ro ? "Vezi grupul" : "View group"}
                className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-(--navbar-gray) text-(--text-600) transition hover:bg-(--navbar-gray-highlight)"
                to={`/${language}/courses`}
              >
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </Link>
              <div className="mt-8 flex -space-x-2">
                {friends.slice(0, 3).map((friend) => (
                  <span className="grid size-10 place-items-center rounded-full border-2 border-(--fmi-accent) bg-(--navbar-gray-highlight) text-xs font-bold text-(--text-700)" key={friend.id}>
                    {friend.initials}
                  </span>
                ))}
              </div>
            </article>
          </section>
        </aside>
      </div>
    </div>
  );
}
