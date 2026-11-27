/**
 * Builds a text-to-image prompt from a product's name and description so a
 * product photo can be generated automatically. Mirrors the server helper of
 * the same name so the admin preview matches what the API stores.
 */
export function buildProductImagePrompt(name: string, description?: string | null): string {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return '';
  }
  const summary = (description ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
  const detail = summary ? `, ${summary}` : '';
  return `Professional e-commerce product photograph of ${trimmedName}${detail}, centered on a clean plain white background, studio lighting, sharp focus, high detail, no text, no watermark`.slice(
    0,
    512,
  );
}
