export async function getCourseDescription(courseSlug: string): Promise<string | null> {
  const response = await fetch(
    `/api/courses/description?slug=${encodeURIComponent(courseSlug)}`,
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to load course description (HTTP ${response.status})`);
  }
  const body: unknown = await response.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("description" in body) ||
    typeof body.description !== "string"
  ) {
    throw new Error("Invalid course description response");
  }
  return body.description.trim() ? body.description : null;
}
