// src/utils.ts
/**
 * Safely parses JSON coming back from OpenAI (or any external source).
 * Throws a clear error if content is null or invalid JSON.
 */
export function safeParse<T = any>(content: string | null): T {
  if (!content) {
    throw new Error("No content returned from OpenAI");
  }
  try {
    return JSON.parse(content) as T;
  } catch (err) {
    throw new Error("Invalid JSON returned from OpenAI");
  }
}
