export type GeneratedImageSize =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9';

const IMAGE_ENDPOINT = 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image';

/**
 * Builds a URL for the platform text-to-image endpoint. Every storefront image
 * is generated through this helper so the UI never depends on external
 * placeholder services. The prompt is URL-encoded; the size defaults to `square`.
 */
export function generatedImage(prompt: string, size: GeneratedImageSize = 'square'): string {
  return `${IMAGE_ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;
}
