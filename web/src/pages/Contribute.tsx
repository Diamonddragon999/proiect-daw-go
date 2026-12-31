import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, Check, FileText, Link2, NotebookPen, PenLine, Search, Send, ShieldCheck, Wrench } from "lucide-react";
import Reveal from "@/components/Reveal";
import { dictionaries, isLanguage } from "@/i18n";

const repository = "https://github.com/Diamonddragon999/proiect-daw-go";

// Same order as contribute.ways in the dictionaries.
const wayStyles = [
  { icon: FileText, file: "curs_07.pdf", tint: "var(--fmi-logo-page-1)" },
  { icon: NotebookPen, file: "lesson.md", tint: "var(--fmi-light-blue)" },
  { icon: Wrench, file: "broken_link.txt", tint: "var(--fmi-logo-page-4)" },
];

// Same order as contribute.steps.
const stepIcons = [Search, PenLine, Send, BadgeCheck];
// Same order as contribute.guidelines_list.// Same order as contribute.guidelines_list.
const ruleIcons = [ShieldCheck, Link2, PenLine];

const primaryAction =
  "inline-flex rounded-4xl bg-(--fmi-blue) px-7 py-4 font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97]";
const textLink =
  "text-sm font-semibold text-(--text-600) underline decoration-(--border) underline-offset-4 transition-colors hover:text-(--text-900)";
const sectionTitle = "text-4xl leading-[1.05] font-normal tracking-tight text-balance sm:text-5xl";

function Bar({ className }: { className: string }) {
  return <span className={`block h-2 rounded-full bg-(--text-500)/20 ${className}`} />;
}

const pill = "shrink-0 rounded-full px-3 py-1 text-xs font-semibold";
const sky = "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300";

// Miniatures of the real screens: course lesson list, editor, editor footer, admin lesson list.
function LessonMock({ stage, status }: { stage: number; status: string }) {
  const fileRow = (badge: string) => (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-(--navbar-gray) text-(--fmi-blue) dark:text-(--fmi-light-blue)">
        <FileText className="size-5" />
      </span>
      <span className="flex-1 space-y-2">
        <Bar className="w-4/5" />
        <Bar className="w-1/2" />
      </span>
      {badge && <span className={`${pill} ${badge}`}>{status}</span>}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-sm rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 text-left shadow-sm">
      {stage === 0 && (
        <div className="divide-y divide-(--border)">
          {["w-3/5", "w-2/5"].map((width) => (
            <div key={width} className="flex items-center gap-3 pb-3 not-first:pt-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
                <Check className="size-4" />
              </span>
              <Bar className={width} />
            </div>
          ))}
          <div className="flex items-center gap-3 pt-3">
            <span className="size-7 shrink-0 rounded-full border-2 border-dashed border-(--fmi-light-blue)" />
            <Bar className="w-1/4" />
            <span className={`ml-auto ${pill} ${sky}`}>{status}</span>
          </div>
        </div>
      )}
      {stage === 1 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="size-2 rounded-full bg-amber-400" />
            <span className={`${pill} bg-(--navbar-gray) text-(--text-600)`}>{status}</span>
          </div>
          <div className="rounded-xl bg-(--navbar-gray) px-3 py-3">
            <Bar className="w-1/2" />
          </div>
          <Bar className="w-full" />
          <Bar className="w-5/6" />
          <Bar className="w-2/3" />
        </div>
      )}
      {stage === 2 && (
        <div className="space-y-4">
          {fileRow("")}
          <div className="flex items-center justify-between gap-3 border-t border-(--border) pt-4">
            <span className={`${pill} ${sky}`}>{status}</span>
            <span className="grid h-10 w-16 place-items-center rounded-full bg-(--fmi-blue) text-white">
              <Send className="size-4" />
            </span>
          </div>
        </div>
      )}
      {stage === 3 && fileRow("bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300")}
    </div>
  );
}

export default function Contribute() {
  const { lang } = useParams();
  const [selected, setSelected] = useState(0);
  const [checked, setChecked] = useState<number[]>([]);
  if (!isLanguage(lang)) return null;

  const text = dictionaries[lang].contribute;
  const ready = checked.length === text.guidelines_list.length;

  return (
    <main className="min-h-screen overflow-x-clip bg-background text-(--text-900)">
      <header className="px-6 pt-40 pb-20 text-center sm:pt-48">
        <h1 className="hero-fade mx-auto max-w-4xl text-5xl leading-[1.02] font-normal tracking-tight text-balance sm:text-7xl">
          {text.title}
        </h1>
        <p className="hero-fade mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-(--text-600)">{text.description}</p>

        <fieldset className="hero-fade mx-auto mt-16 max-w-5xl">
          <legend className="mx-auto mb-8 text-2xl font-semibold tracking-tight">{text.preview_title}</legend>
          <div className="grid gap-5 md:grid-cols-3">
            {text.ways.map((way, i) => {
              const { icon: Icon, file, tint } = wayStyles[i];
              return (
                <label
                  key={way.title}
                  style={{ "--tint": tint } as React.CSSProperties}
                  className={`group relative flex cursor-pointer flex-col rounded-[1.5rem] border-2 border-dotted border-(--border) bg-(--fmi-accent) p-7 text-left transition-[border-color,box-shadow] duration-300 has-checked:border-solid has-checked:border-(--fmi-light-blue) has-checked:shadow-xl has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-(--fmi-light-blue) hover:border-(--fmi-light-blue) motion-reduce:transition-none`}
                >
                  <input
                    type="radio"
                    name="way"
                    className="sr-only"
                    checked={selected === i}
                    onChange={() => setSelected(i)}
                  />
                  <span className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-(--tint)/15 text-(--tint)">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span aria-hidden="true" className="font-mono text-xs text-(--text-500)">
                      {file}
                    </span>
                    <Check
                      aria-hidden="true"
                      className="ml-auto size-5 text-(--fmi-blue) opacity-0 group-has-checked:opacity-100 dark:text-(--fmi-light-blue)"
                    />
                  </span>
                  <span className="mt-6 text-xl font-semibold tracking-tight">{way.title}</span>
                  <span className="mt-3 leading-relaxed text-(--text-600)">{way.description}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-10 flex flex-col items-center gap-6">
          {selected === 1 ? (
            <Link to={`/${lang}/studio/editor`} className={primaryAction}>
              {text.open_editor}
            </Link>
          ) : (
            <a href={repository} target="_blank" rel="noreferrer" className={primaryAction}>
              {text.repository_link}
            </a>
          )}
          <div className="flex flex-wrap justify-center gap-8">
            <Link to={`/${lang}/studio`} className={textLink}>
              {text.creator_dashboard}
            </Link>
            <Link to={`/${lang}/courses`} className={textLink}>
              {text.courses_link}
            </Link>
          </div>
        </div>
      </header>

      <section aria-labelledby="process-title" className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <Reveal className="mx-auto mb-20 max-w-2xl text-center">
            <h2 id="process-title" className={sectionTitle}>
              {text.how_title}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-(--text-600)">{text.how_description}</p>
          </Reveal>

          <ol className="relative space-y-16 md:space-y-24">
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-6 -translate-x-1/2 border-l-4 border-dotted border-(--fmi-light-blue) md:left-1/2"
            />
            {text.steps.map((step, i) => {
              const Icon = stepIcons[i];
              const flipped = i % 2 === 1;
              const approved = i === text.steps.length - 1;
              return (
                <li key={step.title} className="relative grid grid-cols-[3rem_1fr] gap-x-5 md:grid-cols-[1fr_4rem_1fr] md:items-center md:gap-x-10">
                  <span
                    aria-hidden="true"
                    className={`row-span-2 flex size-12 items-center justify-center rounded-full border-2 border-(--fmi-blue) md:col-start-2 md:row-span-1 md:row-start-1 md:size-16 dark:border-(--fmi-light-blue) ${
                      approved ? "bg-(--fmi-blue) text-white dark:bg-(--fmi-light-blue)" : "bg-background text-(--fmi-blue) dark:text-(--fmi-light-blue)"
                    }`}
                  >
                    <Icon className="size-5 md:size-7" />
                  </span>

                  <Reveal className={`md:row-start-1 ${flipped ? "md:col-start-3" : "md:col-start-1 md:text-right"}`}>
                    <h3 className="text-3xl leading-tight tracking-tight text-balance">{step.title}</h3>
                    <p className="mt-4 text-lg leading-relaxed text-(--text-600)">{step.description}</p>
                  </Reveal>

                  {/* decorative miniature of the screen used at this step */}
                  <Reveal delay={120} className={`col-start-2 mt-6 md:row-start-1 md:mt-0 ${flipped ? "md:col-start-1" : "md:col-start-3"}`}>
                    <div aria-hidden="true">
                      <LessonMock stage={i} status={step.status} />
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section aria-labelledby="guidelines-title" className="px-3 pt-20 pb-16 sm:px-5 sm:pt-28">
        <Reveal className="mx-auto grid max-w-7xl gap-12 rounded-[2rem] border border-(--border) bg-(--fmi-accent) px-5 py-10 sm:p-12 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:p-16">
          <div className="flex flex-col items-start">
            <h2 id="guidelines-title" className={sectionTitle}>
              {text.guidelines_title}
            </h2>
            <p className="mt-6 max-w-[34ch] text-lg leading-relaxed text-(--text-600)">{text.guidelines_note}</p>

            <div className="mt-10 w-full lg:mt-auto">
              <div aria-hidden="true" className="flex gap-2">
                {text.guidelines_list.map((rule, i) => (
                  <span
                    key={rule.title}
                    className={`h-2 flex-1 rounded-full transition-colors duration-300 ${
                      i < checked.length ? "bg-(--fmi-blue) dark:bg-(--fmi-light-blue)" : "bg-(--border)"
                    }`}
                  />
                ))}
              </div>
              <p role="status" className="mt-4 font-mono text-sm tracking-widest text-(--text-600) uppercase">
                {ready ? text.ready : `${checked.length} / ${text.guidelines_list.length}`}
              </p>
            </div>
          </div>

          <ul className="space-y-4">
            {text.guidelines_list.map((rule, i) => {
              const Icon = ruleIcons[i];
              return (
                <li key={rule.title}>
                  <label className="group relative flex cursor-pointer items-start gap-4 rounded-[1.5rem] border-2 border-transparent bg-background p-5 transition-[border-color] duration-200 has-checked:border-(--fmi-light-blue) has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-(--fmi-light-blue) hover:border-(--border) sm:gap-6 sm:p-7">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked.includes(i)}
                      onChange={() =>
                        setChecked(checked.includes(i) ? checked.filter((n) => n !== i) : [...checked, i])
                      }
                    />
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-(--fmi-accent) text-(--fmi-blue) dark:text-(--fmi-light-blue)">
                      <Icon aria-hidden="true" className="size-6" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-xl font-semibold tracking-tight">{rule.title}</span>
                      <span className="mt-2 block leading-relaxed text-(--text-600)">{rule.text}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-(--text-500)/50 text-transparent transition-colors group-has-checked:border-(--fmi-blue) group-has-checked:bg-(--fmi-blue) group-has-checked:text-white dark:group-has-checked:border-(--fmi-light-blue) dark:group-has-checked:bg-(--fmi-light-blue)"
                    >
                      <Check className="size-4" />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </section>
    </main>
  );
}
