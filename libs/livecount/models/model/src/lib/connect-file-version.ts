export interface ConnectFileVersion {
  /** The file id */
  id: string;
  /** The unique identifier for this specific version */
  versionId: string;
  /** The file name for this version */
  name: string;
  /** The revision number (1-based, most recent first in API response) */
  revision: number;

} 

export interface SelectableFileVersion extends ConnectFileVersion {
  disabled: boolean;

  disableInfo?: string;
}