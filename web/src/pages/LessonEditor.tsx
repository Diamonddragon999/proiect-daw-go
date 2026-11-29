import { useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Eye,
  Folder,
  Plus,
  X,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useParams } from "react-router-dom";

interface EditViewProps {
  content: string;
  onContentChange: (content: string) => void;
  ro: boolean;
}

interface PreviewViewProps {
  title: string;
  description: string;
  content: string;
  ro: boolean;
}

interface LessonCardProps {
  title?: string;
  description?: string;
  time?: string;
  status?: string;
  ro?: boolean;
}

function EditView({ content, onContentChange, ro }: EditViewProps) {
  const [scrollShadows, setScrollShadows] = useState({ top: false, bottom: false });

  const updateScrollShadows = (textarea: HTMLTextAreaElement) => {
    const top = textarea.scrollTop > 0;
    const bottom = textarea.scrollTop + textarea.clientHeight < textarea.scrollHeight - 1;
    setScrollShadows((current) =>
      current.top === top && current.bottom === bottom ? current : { top, bottom },
    );
  };

  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <div className="flex h-full w-full flex-col px-1 py-7 sm:px-2 sm:py-9">
        <div className="relative min-h-0 flex-1">
          <textarea
            value={content}
            onChange={(event) => {
              onContentChange(event.target.value);
              const textarea = event.currentTarget;
              requestAnimationFrame(() => {
                updateScrollShadows(textarea);
              });
            }}
            onScroll={(event) => updateScrollShadows(event.currentTarget)}
            spellCheck
            aria-label={ro ? "Conținut lecție" : "Lesson content"}
            placeholder={ro ? "Începe să scrii..." : "Start writing..."}
            className="h-full min-h-0 w-full resize-none border-0 bg-transparent p-0 text-[15px] leading-7 text-(--text-800) outline-none placeholder:text-(--text-500) placeholder:opacity-60 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/10 to-transparent transition-opacity ${scrollShadows.top ? "opacity-100" : "opacity-0"}`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/10 to-transparent transition-opacity ${scrollShadows.bottom ? "opacity-100" : "opacity-0"}`}
          />
        </div>
      </div>
    </div>
  );
}

function PreviewView({ title, description, content, ro }: PreviewViewProps) {
  return (
    <article className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-5 py-10 text-(--text-800) sm:px-8">
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-(--text-900) sm:text-4xl">
          {title || (ro ? "Titlul lecției" : "Lesson title")}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-base leading-7 text-(--text-600)">
            {description}
          </p>
        )}
        <div className="mt-8 text-[15px] leading-7 [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-(--text-900) [&_h2]:mb-2 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-(--text-900) [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-slate-950 [&_pre]:p-5 [&_pre]:text-sm [&_pre]:text-white [&_code]:font-mono [&_code]:text-sm">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </div>
    </article>
  );
}

function LessonCard({ title, description, time, status, ro }: LessonCardProps){
  return (
    <button type="button" className="flex min-h-36 w-full rounded-[1.25rem] bg-(--fmi-accent) px-4 py-5 text-left shadow-[0_10px_28px_rgba(15,23,42,0.07)] transition-colors hover:bg-(--navbar-gray-highlight) hover:cursor-pointer">
    <span className="flex min-h-26 min-w-0 flex-1 flex-col">
      <span className="block truncate text-base font-semibold text-(--text-900)">
        {title || (ro ? "Lecție fără titlu" : "Untitled lesson")}
      </span>
      <span className="mt-2 block line-clamp-2 pr-1 text-sm leading-5 text-(--text-600)">
        {description || (ro ? "Adaugă o scurtă descriere lecției..." : "Add a short description for this lesson...")}
      </span>
      <span className="mt-auto flex items-center justify-between gap-4 pt-3 text-xs text-(--text-600)">
        <span className="flex items-center gap-1.5">
          <Clock3 aria-hidden="true" className="size-3" />
          {ro ? time : "Just now"}
        </span>
        <span>{ro ? status : "Draft"}</span>
      </span>
    </span>
  </button>
  );
}

function FirstLessonEditor(){
  const { lang } = useParams();
  const ro = lang === "ro";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);
  const [mode, setMode] = useState<"edit" | "preview">("edit");

  const saveDraft = () => {
    localStorage.setItem(
      `lesson-draft-${lang}`,
      JSON.stringify({ title, description, content }),
    );
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className="h-screen overflow-hidden bg-background px-3 py-5 sm:px-5 sm:py-6">
      <div className="grid h-full gap-5 md:grid-cols-[230px_minmax(420px,1fr)]">
        <aside className="hidden min-h-0 flex-col md:flex">
          <div className="mb-4 flex h-16 shrink-0 items-center justify-between px-1">
            <h1 className="text-lg font-normal text-(--text-900)">
              {ro ? "Lecții" : "Lessons"}
            </h1>
            <button
              type="button"
              onClick={() => {
                setTitle("");
                setDescription("");
                setContent("");
              }}
              className="flex size-8 items-center justify-center rounded-full text-(--text-900) transition hover:bg-(--navbar-gray-highlight)"
              aria-label={ro ? "Lecție nouă" : "New lesson"}
              title={ro ? "Lecție nouă" : "New lesson"}
            >
              <Plus aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </button>
          </div>
 
          <nav className="min-h-0 flex-1 space-y-4 overflow-y-auto px-1" aria-label={ro ? "Lista lecțiilor" : "Lesson list"}>
            <LessonCard title="test" description="test" time="acum" status="draft" ro={true} ></LessonCard>
            <LessonCard title="test" description="test" time="acum" status="draft" ro={true} ></LessonCard>
            <LessonCard title="test" description="test" time="acum" status="draft" ro={true} ></LessonCard>
          </nav>
        </aside>

        <section className="flex min-h-0 flex-col overflow-hidden">
          <header className="flex h-16 shrink-0 items-center justify-between px-1 sm:px-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="md:hidden flex size-9 items-center justify-center rounded-full border border-(--border) transition-colors hover:bg-(--navbar-gray-highlight)"
                aria-label={ro ? "Înapoi" : "Back"}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
              </button>
              <div>
                <h2 className="text-lg font-normal text-(--text-900)">
                  {title || (ro ? "Memorie virtuala" : "New lesson")}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex rounded-4xl bg-(--fmi-accent) p-1">
                <button
                  type="button"
                  onClick={() => setMode("edit")}
                  aria-pressed={mode === "edit"}
                  className={`rounded-4xl px-4 py-2 text-sm font-medium transition-colors ${
                    mode === "edit"
                      ? "bg-(--navbar-gray-highlight) text-(--text-900) shadow-sm"
                      : "text-(--text-600) hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                  }`}
                >
                  {ro ? "Editare" : "Edit"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("preview")}
                  aria-pressed={mode === "preview"}
                  className={`inline-flex items-center gap-1.5 rounded-4xl px-4 py-2 text-sm font-medium transition-colors ${
                    mode === "preview"
                      ? "bg-(--navbar-gray-highlight) text-(--text-900) shadow-sm"
                      : "text-(--text-600) hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)"
                  }`}
                >
                  <Eye aria-hidden="true" className="size-3.5" />
                  {ro ? "Previzualizare" : "Preview"}
                </button>
              </div>
              <button
                type="button"
                onClick={saveDraft}
                className="inline-flex items-center justify-center rounded-4xl bg-(--fmi-blue) px-5 py-2.5 text-sm font-light text-white transition-colors hover:bg-(--navbar-gray-highlight)"
              >
                {ro ? "Salvează" : "Save"}
              </button>
            </div>
          </header>

          {mode === "edit" ? (
            <EditView content={content} onContentChange={setContent} ro={ro} />
          ) : (
            <PreviewView
              title={title}
              description={description}
              content={content}
              ro={ro}/>
          )}
        </section>
      </div>
    </div>
  );  
}

function FileCard({ name, active = false }: { name: string; active?: boolean }) {
	return (
		<div className={`flex items-center gap-2.5 truncate rounded-lg px-2.5 py-2 text-sm transition-colors ${active ? "bg-(--fmi-accent) text-(--text-900)" : "text-(--text-700) hover:bg-(--navbar-gray-highlight)"}`}>
			<svg className="h-4 w-4 shrink-0 text-sky-500" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
				<path d="M22.27 19.385H1.73A1.73 1.73 0 0 1 0 17.655V6.345a1.73 1.73 0 0 1 1.73-1.73h20.54A1.73 1.73 0 0 1 24 6.345v11.308a1.73 1.73 0 0 1-1.73 1.731zM5.769 15.923v-4.5l2.308 2.885 2.307-2.885v4.5h2.308V8.078h-2.308l-2.307 2.885-2.308-2.885H3.46v7.847zM21.232 12h-2.309V8.077h-2.307V12h-2.308l3.461 4.039z" />
			</svg>
			<span className="truncate">{name}</span>
		</div>
	);
}

interface EditorFileCardProps {
	children: React.ReactNode;
	active?: boolean;
}

function EditorFileCard({ children, active = false }: EditorFileCardProps) {
	return (
		<div className={`rounded-xl px-3 py-1.5 flex items-center justify-between gap-4 cursor-pointer transition-colors hover:bg-(--navbar-gray-highlight) ${active ? "bg-(--navbar-gray-highlight)" : "bg-(--navbar-gray)"}`}>
			<span className="text-sm text-(--text-800)">{children}</span>
			<X className="w-4 h-4 text-(--text-800) hover:text-white" />
		</div>
	);
}

function SecondLessonEditor(){
	const [code, setCode] = useState(`function greet(name: string) {
  return \`Hello, \${name}!\`;
}

const message = greet("world");
console.log(message);

// Edit this sample code
for (let index = 1; index <= 5; index++) {
  console.log(\`Line \${index}\`);
}

export default greet;`);
	const [editorScrollTop, setEditorScrollTop] = useState(0);
	const lineCount = code.split("\n").length;

	return(
		<div className="bg-background w-full h-screen min-w-0 py-4 flex flex-row gap-4">
			<aside className="bg-background w-[20vw] shrink-0 p-1 py-4 flex flex-col gap-3">
				<div className="flex h-10 w-full items-center justify-between gap-2 px-2">
					<h1 className="text-md font-medium tracking-wide text-(--text-900)">Explorer</h1>
					<div className="flex items-center gap-1">
						<button type="button" aria-label="New folder" title="New folder" className="rounded-xl p-1.5 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)">
							<Folder aria-hidden="true" className="size-5" />
						</button>
						<button type="button" aria-label="New file" title="New file" className="rounded-xl p-1.5 text-(--text-600) transition-colors hover:bg-(--navbar-gray-highlight) hover:text-(--text-900)">
							<Plus aria-hidden="true" className="size-5" />
						</button>
					</div>
				</div>
				<div className="flex flex-col gap-0.5 px-1">
					<FileCard name="Lecția_1.md" active />
					<FileCard name="Lecția_2.md" />
					<FileCard name="Lecția_3.md" />
					<FileCard name="Exemple.md" />
					<FileCard name="Resurse.md" />
					<FileCard name="Teme.md" />
					<FileCard name="Note.md" />
				</div>
			</aside>
			<div className="bg-(--fmi-accent) h-full min-w-0 flex-1 rounded-4xl shadow-xl p-4 flex flex-col">
				<nav className="w-full shrink-0 rounded-4xl p-1 flex flex-row items-center justify-start gap-3 px-2">
					<EditorFileCard active={true}>File1.tsx</EditorFileCard>
					<EditorFileCard>File1.tsx</EditorFileCard>
					<EditorFileCard>File1.tsx</EditorFileCard>
					<EditorFileCard>File1.tsx</EditorFileCard>
				</nav>
				<div className="-mx-1 mt-3 flex min-h-0 flex-1 overflow-hidden rounded-xl bg-(--fmi-accent) text-sm">
					<div
						aria-hidden="true"
						className="w-12 shrink-0 overflow-hidden py-4 text-right font-mono text-(--text-500)"
					>
						<div
							className="leading-6"
							style={{ transform: `translateY(-${editorScrollTop}px)` }}
						>
							{Array.from({ length: lineCount }, (_, index) => (
								<div key={index} className="h-6 px-3">{index + 1}</div>
							))}
						</div>
					</div>
					<textarea
						aria-label="Code editor"
						className="min-w-0 flex-1 resize-none overflow-auto bg-transparent p-4 font-mono leading-6 text-(--text-800) outline-none [scrollbar-color:var(--border)_transparent]"
						spellCheck={false}
						value={code}
						wrap="off"
						onChange={(event) => setCode(event.target.value)}
						onScroll={(event) => setEditorScrollTop(event.currentTarget.scrollTop)}
					/>
				</div>
			</div>
    	</div>
  );
}

export default function LessonEditor() {
	return(<SecondLessonEditor></SecondLessonEditor>);
}
