import { useEffect, useMemo, useState } from "react";
import { Ban, Crown, EllipsisVertical, Fingerprint, Search, Trash2, Users } from "lucide-react";

type AdminUser = {
  id: number;
  name: string;
  email: string;
};

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [bannedIds, setBannedIds] = useState<number[]>([]);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [adminIds, setAdminIds] = useState<number[]>([]);

  useEffect(() => {
    setAdminIds(users.filter((user) => user.name.toLowerCase().includes("darius")).map((user) => user.id));
  }, [users]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error("Failed to load users");
        const body = await response.json() as { items?: AdminUser[] };
        setUsers(Array.isArray(body.items) ? body.items : []);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Failed to load users");
      } finally {
        setLoading(false);
      }
    };
    void loadUsers();
  }, []);

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return users;
    return users.filter((user) =>
      `${user.name} ${user.email}`.toLowerCase().includes(normalizedQuery),
    );
  }, [query, users]);

  const toggleBan = (id: number) => {
    setBannedIds((current) =>
      current.includes(id)
        ? current.filter((bannedId) => bannedId !== id)
        : [...current, id],
    );
  };

  const deleteUser = (id: number) => {
    if (!window.confirm("Delete this user account?")) return;
    setUsers((current) => current.filter((user) => user.id !== id));
  };

  const toggleAdmin = (id: number) => {
    setAdminIds((current) =>
      current.includes(id)
        ? current.filter((adminId) => adminId !== id)
        : [...current, id],
    );
  };

  return (
    <main className="mx-auto min-h-screen max-w-[1600px] px-2 py-6 sm:px-2 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Search users</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-(--text-500)"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or email"
            className="h-12 w-full rounded-full border border-(--border) bg-(--fmi-accent) pl-11 pr-4 text-sm text-(--text-900) outline-none transition-[border-color,box-shadow] placeholder:text-(--text-500) focus:border-(--fmi-blue) focus:ring-4 focus:ring-(--fmi-blue)/15"
          />
        </label>
      </header>

      <section className="mt-6">
        {error ? (
          <p role="alert" className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">{error}</p>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-52 animate-pulse rounded-3xl border border-(--border) bg-(--navbar-gray)" />
            ))}
          </div>
        ) : visibleUsers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-(--border) bg-(--fmi-accent) p-8 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-(--navbar-gray) text-(--text-500)">
              <Users aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-4 font-semibold">{query ? "No matching users" : "No users found"}</p>
            <p className="mt-1 text-sm text-(--text-600)">
              {query ? "Try a different name or email address." : "New accounts will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleUsers.map((user) => {
              const banned = bannedIds.includes(user.id);
              const inactive = user.name.toLowerCase().includes("darius");
              const admin = adminIds.includes(user.id);
              const initials = user.name
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join("") || "?";

              return (
                <article
                  key={user.id}
                  className="group rounded-3xl border border-(--border) bg-(--fmi-accent) p-5 shadow-sm transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-(--fmi-blue)/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-(--fmi-light-blue) to-(--fmi-blue) text-sm font-bold text-white shadow-sm">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                          <p className="truncate font-semibold">{user.name}</p>
                          <div
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--navbar-gray) px-2 py-1 text-[11px] font-bold text-(--fmi-blue)"
                            title={`Account ID ${user.id}`}
                          >
                            <Fingerprint aria-hidden="true" className="size-3" />
                            <span className="font-mono tracking-wide">#{String(user.id).padStart(4, "0")}</span>
                          </div>
                          {admin && (
                            <span
                              className="inline-flex shrink-0 items-center text-(--text-500)"
                              title="Admin"
                              aria-label="Admin"
                            >
                              <Crown aria-hidden="true" className="size-4" />
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm text-(--text-600)">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center justify-center gap-1">
                      <div
                        className={`rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                          banned
                            ? "bg-red-100/80 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                            : inactive
                              ? "bg-(--navbar-gray) text-(--text-600)"
                              : "bg-(--fmi-blue)/10 text-(--fmi-blue) dark:bg-sky-400/10 dark:text-sky-300"
                        }`}
                      >
                        {banned ? "Banned" : inactive ? "Inactive" : "Active"}
                      </div>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setOpenMenuId((current) => current === user.id ? null : user.id)}
                          className="grid size-8 place-items-center rounded-full text-(--text-500) transition-colors hover:bg-(--navbar-gray) hover:text-(--text-900)"
                          aria-label={`Actions for ${user.name}`}
                          aria-expanded={openMenuId === user.id}
                        >
                          <EllipsisVertical aria-hidden="true" className="size-5" />
                        </button>
                        {openMenuId === user.id && (
                          <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-2xl border border-(--border) bg-(--fmi-accent) p-1.5 shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                toggleAdmin(user.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-(--text-700) hover:bg-(--navbar-gray)"
                            >
                              <Crown aria-hidden="true" className="size-4" />
                              {admin ? "Remove admin" : "Make admin"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toggleBan(user.id);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-(--text-700) hover:bg-(--navbar-gray)"
                            >
                              <Ban aria-hidden="true" className="size-4" />
                              {banned ? "Unban" : "Ban"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                deleteUser(user.id);
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
