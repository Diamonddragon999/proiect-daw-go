import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import studyActivityArt from "@/assets/study-activity-art.png";
import type { Dictionary } from "@/i18n";

type SocialFriend = {
  id: string;
  name: string;
  initials: string;
};

type SocialDesktopCommunityProps = {
  friends: SocialFriend[];
  language: string;
  text: Dictionary["social"];
  onAddFriend: () => void;
};

export default function SocialDesktopCommunity({
  friends,
  language,
  text,
  onAddFriend,
}: SocialDesktopCommunityProps) {
  const activity = [
    { name: "Alex Morgan", initials: "AM", time: text.firstTime, action: text.activity, lesson: text.firstLesson, tags: text.first_tags },
    { name: "Mira Ionescu", initials: "MI", time: text.secondTime, action: text.shared, lesson: text.secondLesson, tags: text.second_tags },
  ];

  return (
    <div className="mx-auto hidden h-full w-full max-w-[1500px] flex-col gap-6 overflow-hidden px-1 md:flex">
      <header className="shrink-0 px-2 pt-2">
        <h1 className="text-center text-5xl font-semibold tracking-tight text-(--text-900)">
          {text.community_title}
        </h1>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-8">
        <div className="grid shrink-0 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]">
          <section aria-labelledby="desktop-friends-title" className="min-w-0 rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="desktop-friends-title" className="text-xl font-semibold">{text.friends}</h2>
              <span className="text-sm text-(--text-500)">{friends.length} {text.friends_count}</span>
            </div>
            <div className="editor-scrollbar-hidden flex gap-5 overflow-x-auto">
              <button
                className="flex w-20 shrink-0 flex-col items-center gap-2 text-center"
                onClick={onAddFriend}
                type="button"
              >
                <span className="grid size-16 place-items-center rounded-full bg-(--fmi-blue) text-3xl font-light leading-none text-(--text-white-900) shadow-sm">+</span>
                <span className="w-full text-sm font-medium leading-4 text-(--text-800)">{text.add_friend}</span>
              </button>
              {friends.map((friend) => (
                <div className="flex w-20 shrink-0 flex-col items-center gap-2 text-center" key={friend.id}>
                  <span className="grid size-16 place-items-center rounded-full bg-(--navbar-gray-highlight) text-base font-bold text-(--text-900)">
                    {friend.initials}
                  </span>
                  <span className="w-full truncate text-sm font-medium text-(--text-800)">{friend.name.split(" ")[0]}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="desktop-group-title">
            <article className="relative flex h-full flex-col justify-between rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 shadow-sm">
              <h2 id="desktop-group-title" className="text-sm font-semibold text-(--text-500)">{text.study_group}</h2>
              <h3 className="mt-1 pr-14 text-xl font-bold">{text.group_name}</h3>
              <Link
                aria-label={text.view_group}
                className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-(--navbar-gray) text-(--text-600) transition hover:bg-(--navbar-gray-highlight)"
                to={`/${language}/courses`}
              >
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </Link>
              <div className="mt-4 flex -space-x-2">
                {friends.slice(0, 3).map((friend) => (
                  <span className="grid size-10 place-items-center rounded-full border-2 border-(--fmi-accent) bg-(--navbar-gray-highlight) text-xs font-bold text-(--text-700)" key={friend.id}>
                    {friend.initials}
                  </span>
                ))}
              </div>
            </article>
          </section>
        </div>

        <section aria-labelledby="desktop-activity-title" className="flex min-h-0 flex-1 flex-col">
          <h2 id="desktop-activity-title" className="mb-4 px-2 text-2xl font-semibold">{text.activity_title}</h2>
          <div className="editor-scrollbar-hidden min-h-0 flex-1 grid grid-cols-1 items-start gap-5 overflow-y-auto overscroll-contain pr-2 lg:grid-cols-2">
            {activity.map((item) => (
              <article className="overflow-hidden rounded-3xl border border-(--border) bg-(--fmi-accent) p-2 shadow-md" key={item.name}>
                <div className="flex items-center gap-3 py-2">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--navbar-gray-highlight) text-xs font-bold text-(--text-700)">
                    {item.initials}
                  </span>
                  <h3 className="min-w-0 flex-1 truncate font-semibold leading-5 text-(--text-900)">{item.name}</h3>
                  <p className="shrink-0 text-xs text-(--text-500)">{item.time}</p>
                </div>
                <div className="relative aspect-[1.7] overflow-hidden rounded-2xl">
                  <img
                    alt={text.activity_image_alt}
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
      </div>
    </div>
  );
}
