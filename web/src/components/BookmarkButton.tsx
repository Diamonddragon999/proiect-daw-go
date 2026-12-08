import { Bookmark } from "lucide-react";

const tones = {
  light: {
    on: "bg-(--fmi-blue) text-white ring-(--fmi-blue)",
    off: "bg-(--fmi-accent)/90 text-(--text-700) ring-(--border) hover:text-(--fmi-blue) dark:hover:text-(--fmi-light-blue)",
  },
  // for buttons sitting on a blue poster
  onBlue: {
    on: "bg-white text-(--fmi-blue) ring-white",
    off: "bg-white/20 text-white ring-white/30 hover:bg-white/30",
  },
};

// Sits next to a course link, never inside it, so the card stays a single link target.
export default function BookmarkButton({
  active,
  label,
  onToggle,
  className = "",
  tone = "light",
}: {
  active: boolean;
  label: string;
  onToggle: () => void;
  className?: string;
  tone?: keyof typeof tones;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={`grid size-9 place-items-center rounded-full shadow-sm ring-1 backdrop-blur transition-[background-color,color,scale,opacity] hover:scale-110 active:scale-95 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-(--fmi-blue) ${
        tones[tone][active ? "on" : "off"]
      } ${className}`}
    >
      <Bookmark aria-hidden="true" className={`size-4 transition-[fill] ${active ? "fill-current" : ""}`} />
    </button>
  );
}
