import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  LogOut,
  Moon,
  PenLine,
  BookOpen,
  Settings,
  Sun,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { isLanguage } from "@/i18n";

function SidebarTooltip({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`group/tooltip relative flex ${className}`}>
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1 translate-x-1 whitespace-nowrap rounded-lg border border-(--border) bg-(--fmi-accent) px-2.5 py-1.5 text-xs font-medium text-(--text-800) opacity-0 shadow-md transition-all duration-150 group-hover/tooltip:translate-x-0 group-hover/tooltip:opacity-100 group-focus-within/tooltip:translate-x-0 group-focus-within/tooltip:opacity-100 md:block"
      >
        {label}
      </span>
    </div>
  );
}

export default function StudioLayout() {
  const { lang } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const dark =
      savedTheme === "dark" ||
      (!savedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  useEffect(() => {
    if (!accountSettingsOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAccountSettingsOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [accountSettingsOpen]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const toggleLanguage = () => {
    const nextLang = lang === "en" ? "ro" : "en";
    navigate(location.pathname.replace(`/${lang}`, `/${nextLang}`));
  };

  if (!isLanguage(lang)) return null;
  const ro = lang === "ro";
  const items = [
    {
      name: ro ? "Panou" : "Dashboard",
      path: `/${lang}/studio`,
      icon: LayoutDashboard,
    },
    {
      name: ro ? "Cursuri" : "Courses",
      path: `/${lang}/studio/courses`,
      icon: BookOpen,
    },
    {
      name: ro ? "Lecții" : "Lessons",
      path: `/${lang}/studio/editor`,
      icon: PenLine,
    },
    {
      name: "Social",
      path: `/${lang}/studio/social`,
      icon: UsersRound,
    },
  ];

  return (
    <main className="min-h-screen bg-background text-(--text-900)">
      <aside className="fixed inset-x-3 bottom-3 top-auto z-40 flex h-auto w-auto flex-row items-center justify-between bg-transparent px-0 py-0 md:bottom-4 md:left-4 md:right-auto md:top-4 md:w-[76px] md:flex-col md:items-center md:rounded-4xl md:bg-(--fmi-accent) md:px-3 md:py-4 md:shadow-sm">
        <nav className="mr-2 flex flex-1 flex-row justify-between gap-0 rounded-4xl bg-(--fmi-accent) p-2 shadow-lg md:mr-0 md:flex-none md:flex-col md:gap-2 md:rounded-4xl md:bg-(--navbar-gray) md:p-1.5 md:shadow-none" aria-label={ro ? "Navigare studio" : "Studio navigation"}>
          {items.map((item) => {
            const active =
              item.path === `/${lang}/studio`
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <SidebarTooltip className="flex-1 md:flex-none" key={item.path} label={item.name}>
                <Link
                  to={item.path}
                  className={`flex size-12 w-full items-center justify-center rounded-3xl transition-colors md:size-12 md:w-12 ${
                    active
                      ? "bg-(--navbar-gray-highlight) text-(--text-900)"
                      : "text-(--text-600) hover:bg-(--navbar-gray-highlight)"
                  }`}
                  aria-label={item.name}
                >
                  <Icon aria-hidden="true" className="size-6 md:size-[21px]" />
                </Link>
              </SidebarTooltip>
            );
          })}
        </nav>

        <div role="group" aria-label={ro ? "Setări cont" : "Account settings"} className="relative ml-auto flex flex-row-reverse items-center md:ml-0 md:mt-auto md:flex-col-reverse md:rounded-4xl md:bg-(--navbar-gray) md:p-1.5">
          <SidebarTooltip label={ro ? "Cont" : "Account"}>
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              className={`flex size-16 items-center justify-center rounded-full bg-(--fmi-accent) shadow-lg transition-colors md:size-12 md:bg-transparent md:shadow-none md:rounded-full ${
                accountOpen
                  ? "bg-(--navbar-gray-highlight) text-(--text-900)"
                  : "text-(--text-600) hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
              }`}
              aria-label={ro ? "Meniu cont" : "Account menu"}
              aria-expanded={accountOpen}
              aria-controls="account-menu"
            >
              <UserRound aria-hidden="true" className="size-6 md:size-5" />
            </button>
          </SidebarTooltip>
          <div
            id="account-menu"
            aria-hidden={!accountOpen}
            className={`absolute bottom-full right-0 z-50 mb-3 w-16 rounded-4xl bg-(--fmi-accent) p-1 shadow-lg transition-[max-height,opacity,transform] duration-300 md:static md:mb-0 md:w-auto md:rounded-none md:bg-transparent md:p-0 md:shadow-none ${
              accountOpen
                ? "max-h-60 translate-y-0 overflow-visible opacity-100"
                : "pointer-events-none max-h-0 translate-y-2 overflow-hidden opacity-0"
            }`}
          >
            <div className="flex flex-col items-center gap-2 py-1 md:pb-2">
              <SidebarTooltip label={isDark ? (ro ? "Mod luminos" : "Light mode") : (ro ? "Mod întunecat" : "Dark mode")}>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    setAccountOpen(false);
                  }}
                  tabIndex={accountOpen ? 0 : -1}
                  aria-label={isDark ? (ro ? "Mod luminos" : "Light mode") : (ro ? "Mod întunecat" : "Dark mode")}
                  aria-pressed={isDark}
                  className="group flex size-12 items-center justify-center rounded-3xl text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                >
                  <span aria-hidden="true" className="relative flex size-5 items-center justify-center">
                    <Sun
                      className={`absolute size-5 transition-all duration-200 ${isDark ? "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-50" : "scale-100 opacity-100 group-hover:scale-75 group-hover:opacity-0"}`}
                    />
                    <Moon
                      className={`absolute size-5 transition-all duration-200 ${isDark ? "scale-100 opacity-100 group-hover:scale-75 group-hover:opacity-0" : "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-50"}`}
                    />
                  </span>
                </button>
              </SidebarTooltip>
              <SidebarTooltip label={lang === "en" ? "Change language to Romanian" : "Change language to English"}>
                <button
                  type="button"
                  onClick={() => {
                    toggleLanguage();
                    setAccountOpen(false);
                  }}
                  tabIndex={accountOpen ? 0 : -1}
                  aria-label={lang === "en" ? "Change language to Romanian" : "Change language to English"}
                  className="group flex size-12 items-center justify-center rounded-3xl text-(--text-600) text-sm transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                >
                  <span aria-hidden="true" className="relative flex size-7 items-center justify-center font-bold">
                    <span className={`absolute transition-all duration-200 ${lang === "en" ? "scale-100 opacity-100 group-hover:scale-90 group-hover:opacity-0" : "scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-50"}`}>EN</span>
                    <span className={`absolute transition-all duration-200 ${lang === "ro" ? "scale-100 opacity-100 group-hover:scale-90 group-hover:opacity-0" : "scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-50"}`}>RO</span>
                  </span>
                </button>
              </SidebarTooltip>
              <SidebarTooltip label={ro ? "Setări cont" : "Account settings"}>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setAccountSettingsOpen(true);
                  }}
                  tabIndex={accountOpen ? 0 : -1}
                  aria-label={ro ? "Setări cont" : "Account settings"}
                  className="flex size-12 items-center justify-center rounded-3xl text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                >
                  <Settings aria-hidden="true" className="size-5" />
                </button>
              </SidebarTooltip>
              <SidebarTooltip label={ro ? "Ieșire din studio" : "Exit studio"}>
                <Link
                  to={`/${lang}/contribute`}
                  tabIndex={accountOpen ? 0 : -1}
                  aria-label={ro ? "Ieșire din studio" : "Exit studio"}
                  className="flex size-12 items-center justify-center rounded-3xl text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                  onClick={() => setAccountOpen(false)}
                >
                  <LogOut aria-hidden="true" className="size-5" />
                </Link>
              </SidebarTooltip>
            </div>
          </div>
        </div>
      </aside>

      {accountSettingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAccountSettingsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-settings-title"
            className="relative min-h-40 w-full max-w-md rounded-4xl bg-(--fmi-accent) shadow-xl"
          >
            <h2 id="account-settings-title" className="sr-only">
              {ro ? "Setări cont" : "Account settings"}
            </h2>
            <button
              type="button"
              autoFocus
              onClick={() => setAccountSettingsOpen(false)}
              aria-label={ro ? "Închide setările contului" : "Close account settings"}
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full text-(--text-600) transition-colors hover:bg-(--navbar-gray) hover:text-(--text-900)"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </section>
        </div>
      )}

      <div className="min-h-screen px-4 pb-24 pt-4 md:pl-[108px] md:pr-4 md:pb-0 md:pt-0">
        <Outlet />
      </div>
    </main>
  );
}
