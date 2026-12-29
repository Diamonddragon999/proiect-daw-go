import { useState, type ReactNode } from "react";
import {
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";

function Tooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="group/tooltip relative flex flex-1 md:flex-none">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-(--border) bg-(--fmi-accent) px-2.5 py-1.5 text-xs font-medium text-(--text-800) opacity-0 shadow-md transition-all group-hover/tooltip:opacity-100 md:block"
      >
        {label}
      </span>
    </div>
  );
}

export default function AdminLayout() {
  const location = useLocation();
  const [accountOpen, setAccountOpen] = useState(false);
  const items = [
    { name: "Overview", path: "/admin", icon: LayoutDashboard },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Courses", path: "/admin/courses", icon: BookOpen },
    { name: "Lessons", path: "/admin/lessons", icon: FileText },
  ];

  return (
    <main className="min-h-screen bg-background text-(--text-900)">
      <aside className="fixed inset-x-3 bottom-3 z-40 flex h-auto flex-row items-center md:bottom-4 md:left-4 md:right-auto md:top-4 md:h-auto md:w-[76px] md:flex-col md:items-center md:rounded-4xl md:bg-(--fmi-accent) md:px-3 md:py-4 md:shadow-sm">
        <nav
          className="mr-2 flex flex-1 flex-row justify-between gap-0 rounded-4xl bg-(--fmi-accent) p-2 shadow-lg md:mr-0 md:flex-none md:flex-col md:gap-2 md:rounded-4xl md:bg-(--navbar-gray) md:p-1.5 md:shadow-none"
          aria-label="Admin navigation"
        >
          {items.map((item) => {
            const active =
              item.path === "/admin"
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Tooltip key={item.path} label={item.name}>
                <Link
                  to={item.path}
                  className={`flex size-12 w-full items-center justify-center rounded-3xl transition-colors md:w-12 ${
                    active
                      ? "bg-(--navbar-gray-highlight) text-(--text-900)"
                      : "text-(--text-600) hover:bg-(--navbar-gray-highlight)"
                  }`}
                  aria-label={item.name}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon aria-hidden="true" className="size-[21px]" />
                </Link>
              </Tooltip>
            );
          })}
        </nav>

        <div className="relative ml-auto md:ml-0 md:mt-auto">
          <Tooltip label="Account">
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              className={`flex size-12 items-center justify-center rounded-full transition-colors ${
                accountOpen
                  ? "bg-(--navbar-gray-highlight)"
                  : "bg-(--fmi-accent) shadow-lg hover:bg-(--navbar-gray-highlight) md:bg-transparent md:shadow-none"
              }`}
              aria-label="Account"
              aria-expanded={accountOpen}
            >
              <Sparkles aria-hidden="true" className="size-5" />
            </button>
          </Tooltip>
          {accountOpen && (
            <div className="absolute bottom-full right-0 mb-3 w-48 rounded-3xl border border-(--border) bg-(--fmi-accent) p-2 shadow-lg md:right-auto md:bottom-0 md:left-full md:mb-0 md:ml-3">
              <Link
                to="/en"
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-(--text-700) hover:bg-(--navbar-gray)"
              >
                <Settings aria-hidden="true" className="size-4" />
                View website
              </Link>
              <Link
                to="/en/login"
                className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-(--text-700) hover:bg-(--navbar-gray)"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Sign out
              </Link>
            </div>
          )}
        </div>
      </aside>

      <div className="min-h-screen px-4 pb-24 pt-4 md:pl-[108px] md:pr-4 md:pb-0 md:pt-0">
        <Outlet />
      </div>
    </main>
  );
}
