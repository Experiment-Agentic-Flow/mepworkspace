/**
 * Project image upload payload for Corsa API file service.
 * Used with POST /project and PUT /project/{id} endpoints.
 *
 * @see FileService-Upload-Download-Implementation-Guide.md - "Create a Project with an Inline Image"
 */
export interface ProjectImageUpload {
  /** File name (max 255 characters). Should include extension (.jpg, .png, .gif, .webp, .bmp) */
  fileName?: string | null;
  /** MIME type (e.g. 'image/png', 'image/jpeg'). Must be supported: image/jpeg, image/png, image/gif, image/webp, image/bmp */
  contentType?: string | null;
  /** Base64-encoded file content (no 'data:...' prefix). Decoded size limit: 2 MB. */
  contentBase64?: string | null;
}
