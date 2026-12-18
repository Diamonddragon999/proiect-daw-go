import type { ReactNode } from "react";
import { Check, PencilRuler } from "lucide-react";
import { columnTemplate } from "@/components/dashboard/layout";
import {
  greetingText,
  normalizeBoard,
  STAT_TYPES,
  statLabels,
  useDashboardPrefs,
  WIDGET_WIDTHS,
  type DashboardPrefs,
} from "@/data/dashboardPrefs";
import { readProfile } from "@/data/profile";
import { dictionaries, type Dictionary, type Language } from "@/i18n";

const block = "rounded-md bg-(--fmi-light-blue)/35";

export function Label({ children }: { children: ReactNode }) {
  return <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-(--text-600)">{children}</h3>;
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div aria-label={label} className="flex gap-1 rounded-2xl bg-(--navbar-gray) p-1" role="group">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-w-0 flex-1 truncate rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
            value === option.value ? "bg-(--fmi-blue) text-white shadow-sm" : "text-(--text-700) hover:bg-(--navbar-gray-highlight)"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Choice({
  active,
  onClick,
  title,
  children,
  compact = false,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex flex-1 flex-col border-2 text-left transition-colors ${
        compact ? "gap-2 rounded-2xl p-2" : "gap-3 rounded-3xl p-3"
      } ${
        active ? "border-(--fmi-blue) bg-(--navbar-gray)" : "border-transparent bg-(--navbar-gray) hover:border-(--border)"
      }`}
    >
      <span className={`block bg-(--fmi-accent) shadow-sm ${compact ? "rounded-xl p-2" : "rounded-2xl p-2.5"}`}>
        {children}
      </span>
      <span className={`flex items-center justify-between text-sm font-medium text-(--text-900) ${compact ? "" : "px-1"}`}>
        {title}
        <span
          aria-hidden="true"
          className={`grid size-5 place-items-center rounded-full transition-all ${
            active ? "scale-100 bg-(--fmi-blue) text-white" : "scale-75 opacity-0"
          }`}
        >
          <Check className="size-3" />
        </span>
      </span>
    </button>
  );
}

// One setting inside a group: name (and optional hint) on the left, its control on the right; stacks on narrow screens.
function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-(--text-900)">{title}</p>
        {hint && <p className="mt-0.5 text-sm leading-snug text-(--text-600)">{hint}</p>}
      </div>
      <div className="shrink-0 sm:w-88">{children}</div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section>
      <Label>{label}</Label>
      <div className="divide-y divide-(--border) rounded-3xl border border-(--border)">{children}</div>
    </section>
  );
}

export default function DashboardSettings({
  text,
  lang,
  onEditDashboard,
}: {
  text: Dictionary["studio"];
  lang: Language;
  onEditDashboard: () => void;
}) {
  const [prefs, update] = useDashboardPrefs();
  const dashboardText = dictionaries[lang].dashboard;
  const statText = statLabels(dashboardText);
  const greetings: Array<{ value: DashboardPrefs["greeting"]; label: string }> = [
    { value: "default", label: text.settings_greeting_default },
    { value: "time", label: text.settings_greeting_time },
    { value: "custom", label: text.settings_greeting_custom },
  ];

  return (
    <div className="flex flex-col gap-8">
      <Group label={text.settings_greeting}>
        <div className="flex flex-col gap-3 p-4">
          <div className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-(--fmi-blue) to-(--fmi-light-blue) px-5 py-5">
            <span aria-hidden="true" className="absolute -right-8 -top-12 -z-10 size-32 rounded-full border-[18px] border-white/10" />
            <p aria-live="polite" className="truncate text-xl font-semibold text-(--text-white-900)">
              {greetingText(prefs, dashboardText, readProfile().name)}
            </p>
          </div>
          <Segmented label={text.settings_greeting} options={greetings} value={prefs.greeting} onChange={(greeting) => update({ greeting })} />
          {prefs.greeting === "custom" && (
            <input
              value={prefs.customGreeting}
              onChange={(event) => update({ customGreeting: event.target.value })}
              placeholder={text.settings_greeting_placeholder}
              aria-label={text.settings_greeting_custom}
              maxLength={60}
              autoFocus
              className="w-full rounded-2xl border border-(--border) bg-(--fmi-accent) px-4 py-3 text-(--text-900) outline-none placeholder:text-(--text-600) focus:ring-2 focus:ring-(--fmi-blue)"
            />
          )}
        </div>
      </Group>

      <div className="hidden lg:block">
      <Group label={text.settings_layout}>
        <div className="p-4">
          <p className="mb-3 text-sm font-medium text-(--text-900)">{text.settings_columns}</p>
          <div className="flex gap-3">
            {([1, 2, 3] as const).map((count) => (
              <Choice key={count} active={prefs.columnCount === count} onClick={() => update({ columnCount: count })} title={text[`settings_columns_${count}`]}>
                <span className="grid h-12 gap-1.5" style={{ gridTemplateColumns: columnTemplate(normalizeBoard(prefs.board, count).columns, WIDGET_WIDTHS) }}>
                  {Array.from({ length: count }, (_, i) => (
                    <span key={i} className={`${block} flex flex-col gap-1 p-1`}>
                      <span className="h-3 rounded-sm bg-(--fmi-accent)/70" />
                      <span className="h-2 rounded-sm bg-(--fmi-accent)/50" />
                    </span>
                  ))}
                </span>
              </Choice>
            ))}
          </div>
        </div>
        <Row title={text.settings_density}>
          <Segmented
            label={text.settings_density}
            options={[
              { value: "comfortable" as const, label: text.settings_density_comfortable },
              { value: "compact" as const, label: text.settings_density_compact },
            ]}
            value={prefs.density}
            onChange={(density) => update({ density })}
          />
        </Row>
      </Group>
      </div>

      <Group label={text.settings_widgets}>
        <Row title={text.settings_stats}>
          <Segmented
            label={dashboardText.stat_type}
            options={STAT_TYPES.map((value) => ({ value, label: statText[value] }))}
            value={prefs.statType}
            onChange={(statType) => update({ statType })}
          />
        </Row>
        <div className="hidden lg:block">
          <Row title={text.settings_edit_title} hint={text.settings_edit_description}>
            <button
              type="button"
              onClick={onEditDashboard}
              className="ml-auto flex w-full items-center justify-center gap-2 rounded-full sm:w-fit bg-(--fmi-blue) px-5 py-2.5 text-sm font-medium text-white transition-[filter] hover:brightness-110"
            >
              <PencilRuler aria-hidden="true" className="size-4" />
              {text.settings_edit_button}
            </button>
          </Row>
        </div>
      </Group>
    </div>
  );
}
