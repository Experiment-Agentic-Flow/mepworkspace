/**
 * Represents a unique version of a connect file in Trimble Connect.
 * The versionId alone is globally unique, but connectFileId is needed
 * for OPFS directory structure and backend API calls.
 * For legacy models, versionId may be undefined (flat OPFS structure).
 */
export interface ConnectFileVersion {
  /** The Trimble Connect file ID (same across all versions of the file) */
  connectFileId: string;
  /** The Trimble Connect version ID (globally unique per version, optional for legacy models) */
  versionId?: string | null;
}
