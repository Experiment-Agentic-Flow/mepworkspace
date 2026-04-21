/**
 * Details required to add a new version to an existing 3D model.
 * Sent to POST /Connect3DModel/{modelId}/version.
 */
export interface AddModelVersionDetails {
  /** The existing job model ID to which the new version is being added. */
  modelId: string;
  /** Trimble Connect file ID of the new version. */
  connectFileId: string;
  /** Trimble Connect version ID of the new version. */
  versionId: string;
  /** Filename of the new version. */
  name: string;
  /** Base64-encoded thumbnail of the new version. */
  thumbnailPath: string;
}
