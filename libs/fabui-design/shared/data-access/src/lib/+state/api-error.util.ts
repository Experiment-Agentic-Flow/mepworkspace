/**
 * Format an `HttpErrorResponse` (or any error-ish value) into a short, human-
 * readable string, extracting ASP.NET ModelState validation errors when the
 * backend returned them.
 *
 * Behavior:
 *  - Always `console.error`s the full error under a stable prefix so a developer
 *    can see field-level detail in the browser console.
 *  - If `error.error.errors` is a ModelState dictionary (`{ fieldName: string[] }`),
 *    returns a summary like `"Name: required; StartDate: invalid"`.
 *  - Otherwise falls back to `error.error?.title`, `error.error?.message`,
 *    `error.message`, or `error.statusText`.
 */
export function formatApiError(context: string, error: unknown): string {
  const err = error as
    | {
        error?: { errors?: unknown; title?: string; message?: string };
        message?: string;
        statusText?: string;
        status?: number;
      }
    | null
    | undefined;

  // Log the full error so developers can inspect the ModelState payload.
  // eslint-disable-next-line no-console
  console.error(`[fabui-design] ${context}`, error);

  const modelStateSummary = summarizeModelState(err?.error?.errors);
  if (modelStateSummary) {
    return modelStateSummary;
  }
  const title = err?.error?.title?.trim();
  const message = err?.error?.message?.trim();
  const fallback = err?.message?.trim() || err?.statusText?.trim();
  return title || message || fallback || 'Unknown error';
}

function summarizeModelState(errors: unknown): string | null {
  if (!errors || typeof errors !== 'object' || Array.isArray(errors)) {
    return null;
  }
  const entries = Object.entries(errors as Record<string, unknown>)
    .map(([field, msgs]) => {
      const normalized = Array.isArray(msgs) ? msgs : [msgs];
      const text = normalized.filter((m): m is string => typeof m === 'string' && m.length > 0).join(' ');
      return text ? `${field || '_'}: ${text}` : '';
    })
    .filter(Boolean);
  return entries.length ? entries.join('; ') : null;
}
