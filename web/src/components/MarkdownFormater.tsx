import ReactMarkdown from "react-markdown";

export function MarkdownFormater({ children }: { children: string }) {
  return (
    <div className="flex flex-col gap-3 text-base leading-7 text-(--text-800) [&_h1]:mb-2 [&_h1]:mt-8 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h2]:mt-10 [&_h2]:border-b [&_h2]:border-(--border) [&_h2]:pb-2 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h3]:mt-7 [&_h3]:text-xl [&_h3]:font-bold [&_h4]:mt-5 [&_h4]:text-lg [&_h4]:font-bold [&_h5]:mt-4 [&_h5]:font-bold [&_h6]:mt-4 [&_h6]:font-semibold [&_p]:leading-8 [&_a]:font-semibold [&_a]:text-sky-700 [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-bold [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-2 [&_li]:ml-6 [&_li]:list-disc [&_ol_li]:list-decimal [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-sky-500 [&_blockquote]:bg-sky-500/5 [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:text-(--text-600) [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:border [&_pre]:border-white/10 [&_pre]:bg-slate-950 [&_pre]:p-5 [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-slate-100 [&_code]:rounded-md [&_code]:bg-(--navbar-gray) [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_hr]:border-(--border) [&_img]:h-auto [&_img]:max-w-full [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_th]:border [&_th]:border-(--border) [&_th]:bg-(--navbar-gray) [&_th]:px-3 [&_th]:py-2 [&_td]:border [&_td]:border-(--border) [&_td]:px-3 [&_td]:py-2">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
