import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

/**
 * Returns the lowercase file extension from a file name, without the leading dot.
 * Returns an empty string if the name has no extension.
 *
 * @example getFileExtensionFromName('floor-plan.ifc') // 'ifc'
 */
export function getFileExtensionFromName(fileName: string): string {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

/**
 * Returns true when the model file requires server-side conversion before it
 * can be viewed (IFC, RVT formats). For use with {@link IModel.name}.
 */
export function modelNeedsConversion(name: string): boolean {
  const ext = getFileExtensionFromName(name);
  return ['ifc', 'rvt'].includes(ext);
}

/**
 * Loads a Trimble Connect file thumbnail as an authenticated blob URL.
 *
 * The `tokenThumburl=true` endpoint returns a `/data/{id}/{pathToken}` URL, but that URL
 * still requires a valid session (responds 401 INVALID_SESSION when loaded directly by an
 * `<img>` tag which cannot attach the bearer token). We fetch the binary through HttpClient
 * so the auth interceptor adds the Authorization header, then wrap it in an object URL.
 *
 * Caller is responsible for revoking the returned URL via `URL.revokeObjectURL()` when the
 * thumbnail is no longer displayed to avoid leaking blob references.
 */
export async function loadThumbnailUrl(
  httpClient: HttpClient,
  connectUri: string,
  fileId: string
): Promise<string | null> {
  try {
    const response = await firstValueFrom(
      httpClient.get<{
        id: string;
        versionId: string;
        thumbnailUrl: string[];
      }>(`${connectUri}/files/${fileId}?tokenThumburl=true`)
    );

    const signedUrl = response?.thumbnailUrl?.[0];
    if (!signedUrl) return null;

    const blob = await firstValueFrom(httpClient.get(signedUrl, { responseType: 'blob' }));

    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

/**
 * Returns a new thumbnail map with the given file ID mapped to the provided URL,
 * or `null` if `thumbnailUrl` is null (i.e. thumbnail failed to load).
 */
export function withLoadedThumbnail(
  currentThumbnails: Map<string, string>,
  fileId: string,
  thumbnailUrl: string | null
): Map<string, string> | null {
  if (!thumbnailUrl) return null;
  const next = new Map(currentThumbnails);
  next.set(fileId, thumbnailUrl);
  return next;
}
