/**Valid extension to check against processing status for an uploaded file */
export type ValidFileProcessingFormats = 
  'trb' |
  'pdf' |
  'thumbnail' |
  'geojson' |
  'bsq' |
  'f3d';

/**
 * Interface for the response from GetprocessingstatusofaFile
 * https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Files/GetprocessingstatusofaFile
 */
export interface FileProcessingStatus {
  /** The id of the file in question */
  fileId: string;
  /** Status has 0-100 for valid values and negative for processing error */
  status: number;
}

export const ProcessedStatusCode = 100

/**
 * Represents a single version of a file in Trimble Connect.
 * Based on the FileEntry response from GET /files/{fileId}/versions
 * https://app.swaggerhub.com/apis/Trimble-Connect/tcps-int/2.0#/Files/GetversionsofaFile
 * Fetch thumbnail separately via GET /files/{fileId}?versionId=...&include=thumbnailUrl
 */
export interface ConnectFileVersion {
  /** The file id (same for all versions of the same file) */
  id: string;
  /** The unique identifier for this specific version */
  versionId: string;
  /** The file name for this version */
  name: string;
  /** The revision number (1-based, most recent first in API response) */
  revision?: number;
  /** The revision identifier */
  revisionId?: string;
  /** The parent folder id */
  parentId?: string;
  /** The parent type (e.g. 'FOLDER') */
  parentType?: string;

} 
