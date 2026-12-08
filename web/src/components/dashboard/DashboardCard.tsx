import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

// Shell every dashboard widget renders in: title, optional "open" link, and a body that fills the
// height the board gives it. `bare` drops the surface for widgets made of their own cards.
export default function DashboardCard({
	title,
	subtitle,
	aside,
	action,
	bare = false,
	className = "",
	children,
}: {
	title: string;
	subtitle?: string;
	// small control shown at the header's end, e.g. a filter; wraps under the title on narrow cards
	aside?: ReactNode;
	action?: { to: string; label: string };
	bare?: boolean;
	className?: string;
	children: ReactNode;
}) {
	return (
		<section
			className={`flex flex-1 flex-col ${bare ? "" : "rounded-4xl border border-(--border) bg-(--fmi-accent) p-5 shadow-md"} ${className}`}
		>
			<div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-3">
				<div className="min-w-0">
					<h2 className="text-xl font-semibold text-(--text-900)">{title}</h2>
					{subtitle && <p className="truncate text-sm text-(--text-500)">{subtitle}</p>}
				</div>
				{aside}
				{action && (
					<Link
						aria-label={action.label}
						className="grid size-9 shrink-0 place-items-center rounded-full text-(--text-600) transition-colors hover:bg-(--navbar-gray) hover:text-(--text-900)"
						to={action.to}
					>
						<ArrowUpRight aria-hidden="true" className="size-4" />
					</Link>
				)}
			</div>
			{children}
		</section>
	);
}
