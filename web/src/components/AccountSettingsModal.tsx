import { useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Database, LayoutDashboard, Mail, Palette, RotateCcw, TriangleAlert, UserRound, X } from "lucide-react";
import DashboardSettings, { Choice, Label } from "@/components/DashboardSettings";
import { PROFILE_KEY, readProfile } from "@/data/profile";
import type { Dictionary, Language } from "@/i18n";

type Section = "profile" | "appearance" | "dashboard" | "data";

const PROGRESS_PREFIX = "fmi-lib:lesson-progress:";

const inputClass =
  "w-full rounded-2xl border border-transparent bg-(--navbar-gray) py-3 pr-4 pl-11 text-(--text-900) outline-none transition-[border-color,box-shadow] placeholder:text-(--text-500) hover:border-(--border) focus:border-(--fmi-blue) focus:ring-4 focus:ring-(--fmi-blue)/15";

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function Avatar({ name, size }: { name: string; size: "sm" | "lg" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-(--fmi-light-blue) to-(--fmi-blue) font-semibold text-white shadow-sm ring-2 ring-(--fmi-accent) ${
        size === "lg" ? "size-16 text-xl" : "size-10 text-sm"
      }`}
    >
      {initials(name) || <UserRound className={size === "lg" ? "size-7" : "size-5"} />}
    </span>
  );
}

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-(--text-800)">{label}</span>
      <span className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-(--text-500)">
          {icon}
        </span>
        {children}
      </span>
    </label>
  );
}

function ThemePreview({ dark }: { dark: boolean }) {
  return (
    <span className={`flex h-20 gap-1.5 overflow-hidden rounded-xl p-2 ${dark ? "bg-[#0b1220]" : "bg-[#f7f7f7]"}`}>
      <span className={`w-5 rounded-md ${dark ? "bg-[#25282e]" : "bg-white shadow-sm"}`} />
      <span className="flex flex-1 flex-col gap-1.5">
        <span className={`h-4 rounded-md ${dark ? "bg-[#12345c]" : "bg-[#0366d6]"}`} />
        <span className="flex flex-1 gap-1.5">
          <span className={`flex-[1.6] rounded-md ${dark ? "bg-[#25282e]" : "bg-white shadow-sm"}`} />
          <span className={`flex-1 rounded-md ${dark ? "bg-[#25282e]" : "bg-white shadow-sm"}`} />
        </span>
      </span>
    </span>
  );
}

export default function AccountSettingsModal({
  text,
  lang,
  isDark,
  onSetDark,
  onSetLanguage,
  onEditDashboard,
  onClose,
}: {
  text: Dictionary["studio"];
  lang: Language;
  isDark: boolean;
  onSetDark: (dark: boolean) => void;
  onSetLanguage: (lang: Language) => void;
  onEditDashboard: () => void;
  onClose: () => void;
}) {
  const [section, setSection] = useState<Section>("profile");
  // phones show the list of settings first and the chosen one on its own page; md+ shows both side by side
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(readProfile);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  const sections = [
    { id: "profile", label: text.settings_profile, icon: UserRound },
    { id: "appearance", label: text.settings_appearance, icon: Palette },
    { id: "dashboard", label: text.settings_dashboard, icon: LayoutDashboard },
    { id: "data", label: text.settings_data, icon: Database },
  ] as const;
  const current = sections.find((item) => item.id === section)!;

  const clearProgress = () => {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PROGRESS_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
    setConfirming(false);
    setCleared(true);
  };

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-0 backdrop-blur-[3px] md:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-settings-title"
        onSubmit={(event) => {
          event.preventDefault();
          if (section !== "profile") return;
          localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
          setSaved(true);
        }}
        className="pop-in flex h-dvh w-full flex-col overflow-hidden bg-(--fmi-accent) text-(--text-900) shadow-2xl md:h-[44rem] md:max-h-[90vh] md:max-w-5xl md:flex-row md:rounded-[2rem]"
      >
        <aside
          className={`min-h-0 flex-1 shrink-0 flex-col gap-4 overflow-y-auto border-b border-(--border) bg-(--navbar-gray)/40 p-3 md:flex md:w-72 md:flex-none md:overflow-visible md:border-r md:border-b-0 md:p-5 ${
            open ? "hidden" : "flex"
          }`}
        >
          <div className="flex items-center justify-between gap-3 px-1 md:block">
            <h2 id="account-settings-title" className="text-lg font-semibold tracking-tight md:mb-5 md:text-xl">
              {text.account_settings}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={text.close_settings}
              className="rounded-full p-2 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900) md:hidden"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          <nav className="flex flex-col gap-1" aria-label={text.account_settings}>
            {sections.map(({ id, label, icon: Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSection(id);
                    setOpen(true);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 whitespace-nowrap rounded-2xl p-1.5 pr-4 text-left text-base transition-colors md:text-sm ${
                    active
                      ? "bg-(--fmi-accent) font-semibold text-(--text-900) shadow-sm ring-1 ring-(--border)"
                      : "text-(--text-700) hover:bg-(--navbar-gray-highlight)/60 hover:text-(--text-900)"
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-xl transition-colors ${
                      active
                        ? "bg-(--fmi-blue) text-white shadow-sm"
                        : "bg-(--navbar-gray) text-(--text-600) group-hover:text-(--text-900)"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="flex-1">{label}</span>
                  <ChevronRight aria-hidden="true" className="size-4 text-(--text-500) md:hidden" />
                </button>
              );
            })}
          </nav>
        </aside>

        <div className={`min-h-0 min-w-0 flex-1 flex-col md:flex ${open ? "flex" : "hidden"}`}>
          <header className="flex items-center gap-3 px-3 pt-4 pb-3 md:gap-4 md:px-9 md:pt-7 md:pb-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={text.account_settings}
              className="rounded-full p-2 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900) md:hidden"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <h3 className="min-w-0 flex-1 truncate text-xl font-semibold tracking-tight">{current.label}</h3>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label={text.close_settings}
              className="hidden rounded-full p-2 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900) md:block"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </header>
          <div className="mx-5 h-px bg-(--border) md:mx-9" />

          <section key={section} className="hero-fade editor-scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-5 py-6 md:px-9 md:py-7">
            {section === "profile" && (
              <div className="flex max-w-xl flex-col gap-6">
                <div className="flex items-center gap-4">
                  <Avatar name={profile.name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{profile.name || text.settings_no_name}</p>
                    <p className="truncate text-sm text-(--text-600)">{profile.email || "—"}</p>
                  </div>
                </div>
                <Field label={text.settings_name} icon={<UserRound className="size-4" />}>
                  <input
                    value={profile.name}
                    onChange={(event) => {
                      setSaved(false);
                      setProfile({ ...profile, name: event.target.value });
                    }}
                    autoComplete="name"
                    className={inputClass}
                  />
                </Field>
                <Field label={text.settings_email} icon={<Mail className="size-4" />}>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(event) => {
                      setSaved(false);
                      setProfile({ ...profile, email: event.target.value });
                    }}
                    autoComplete="email"
                    className={inputClass}
                  />
                </Field>
              </div>
            )}

            {section === "appearance" && (
              <div className="flex flex-col gap-8">
                <div>
                  <Label>{text.settings_theme}</Label>
                  <div className="flex gap-3">
                    <Choice active={!isDark} onClick={() => onSetDark(false)} title={text.light_mode}>
                      <ThemePreview dark={false} />
                    </Choice>
                    <Choice active={isDark} onClick={() => onSetDark(true)} title={text.dark_mode}>
                      <ThemePreview dark />
                    </Choice>
                  </div>
                </div>
                <div>
                  <Label>{text.settings_language}</Label>
                  <div className="flex gap-3">
                    {(["ro", "en"] as const).map((code) => (
                      <Choice
                        key={code}
                        active={lang === code}
                        onClick={() => lang !== code && onSetLanguage(code)}
                        title={code === "ro" ? "Română" : "English"}
                      >
                        <span className="flex h-12 items-center gap-3 px-1">
                          <span className="grid size-9 place-items-center rounded-xl bg-(--fmi-blue) text-xs font-bold tracking-wide text-white">
                            {code.toUpperCase()}
                          </span>
                          <span className="text-sm text-(--text-600)">
                            {code === "ro" ? "Bună ziua!" : "Hello there!"}
                          </span>
                        </span>
                      </Choice>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === "dashboard" && <DashboardSettings text={text} lang={lang} onEditDashboard={onEditDashboard} />}

            {section === "data" && (
              <div className="max-w-xl rounded-3xl border border-red-500/30 bg-red-500/5 p-5">
                <div className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400">
                    <RotateCcw aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold">{text.settings_clear}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-(--text-600)">{text.settings_clear_description}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {confirming ? (
                    <>
                      <button
                        type="button"
                        autoFocus
                        onClick={clearProgress}
                        className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
                      >
                        <TriangleAlert aria-hidden="true" className="size-4" />
                        {text.settings_clear_confirm}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirming(false)}
                        className="rounded-full px-4 py-2.5 text-sm font-medium text-(--text-700) transition-colors hover:bg-(--navbar-gray)"
                      >
                        {text.settings_cancel}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCleared(false);
                        setConfirming(true);
                      }}
                      className="rounded-full border border-red-500/40 px-5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-600 hover:text-white dark:text-red-400"
                    >
                      {text.settings_clear}
                    </button>
                  )}
                  {cleared && (
                    <span role="status" className="inline-flex items-center gap-1.5 text-sm text-(--text-600)">
                      <Check aria-hidden="true" className="size-4 text-green-600" />
                      {text.settings_cleared}
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          {section === "profile" && (
            <footer className="flex items-center justify-end gap-4 border-t border-(--border) px-5 py-4 md:px-9">
              {saved && (
                <span role="status" className="fade-in inline-flex items-center gap-1.5 text-sm text-(--text-600)">
                  <Check aria-hidden="true" className="size-4 text-green-600" />
                  {text.settings_saved}
                </span>
              )}
              <button
                type="submit"
                className="rounded-full bg-(--fmi-blue) px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-[filter,scale] hover:brightness-110 active:scale-[0.97]"
              >
                {text.settings_save}
              </button>
            </footer>
          )}
        </div>
      </form>
    </div>
  );
}
