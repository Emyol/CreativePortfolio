import { AdminError } from "./server";

// CSRF guard for the admin's state-changing routes: a cross-site form or fetch carries
// the owner's auth cookie but its own Origin, so anything not from this site is refused.
export function sameOrigin(request: Request) {
  const url = new URL(request.url);
  // SITE_URL pins the trusted origin when set; otherwise trust the Host the request came in on.
  const expected =
    process.env.SITE_URL ||
    `${url.protocol}//${request.headers.get("host") || url.host}`;
  if (request.headers.get("origin") !== new URL(expected).origin)
    throw new AdminError("Request origin is not allowed.", 403);
}
// Admin responses hold drafts and session-bound data, so no browser or CDN may cache them.
export function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function failure(error: unknown) {
  // The owner sees a plain message; the log keeps the underlying Supabase error.
  const cause = error instanceof Error ? error.cause : undefined;
  console.error("[admin]", error instanceof Error ? error.message : "Unknown failure", cause ?? "");
  return json(
    {
      error:
        error instanceof AdminError
          ? error.message
          : "The operation failed. Please try again.",
    },
    error instanceof AdminError ? error.status : 500,
  );
}
export async function readBody(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new AdminError("Expected JSON.", 415);
  const text = await request.text();
  // Read as text first so an oversized body is rejected before it is parsed.
  if (text.length > 1000000) throw new AdminError("Content is too large.", 413);
  try {
    return JSON.parse(text);
  } catch {
    throw new AdminError("Invalid JSON.");
  }
}
