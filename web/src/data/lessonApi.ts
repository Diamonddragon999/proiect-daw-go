export interface ApiLesson {
  id: number;
  course_slug: string;
  slug: string;
  title: string;
  language: "en" | "ro";
  category: string;
  description: string;
  content: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface NewLessonInput {
  course_slug: string;
  title: string;
  language: "en" | "ro";
  category: string;
  description: string;
}

export interface LessonUpdateInput {
  title: string;
  category: string;
  description: string;
  content: string;
}

export class LessonApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) {
    throw new LessonApiError(body?.error ?? response.statusText, response.status);
  }
  return body as T;
}

export async function listLessons(courseSlug: string, language?: "en" | "ro"): Promise<ApiLesson[]> {
  const params = new URLSearchParams({ course: courseSlug });
  if (language) params.set("lang", language);
  const body = await request<{ items: ApiLesson[] }>(`/api/lessons?${params.toString()}`);
  return body.items;
}

export function createLesson(input: NewLessonInput): Promise<ApiLesson> {
  return request<ApiLesson>("/api/lessons", { method: "POST", body: JSON.stringify(input) });
}

export function updateLesson(slug: string, input: LessonUpdateInput): Promise<ApiLesson> {
  return request<ApiLesson>(`/api/lessons/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}
