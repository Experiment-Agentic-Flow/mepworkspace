import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { ConnectFileVersion } from './connect-file-version';

/**
 * Version history entry (lightweight, no thumbnail/download URL).
 * Maps to backend ModelVersionConfigView.
 */
export interface ModelVersionConfig {
  connectVersionId: string;
  connectFileId: string;
  name: string;
  versionText?: string;
  versionNumber: number;
  isModelConverted: boolean;
  uploadedAt: string;
}

/**
 * Active version with full data (includes thumbnail and download URL).
 * Maps to backend ActiveModelVersionView.
 */
export interface ActiveModelVersion extends ModelVersionConfig {
  thumbnailPath?: string;
  fileDownloadUrl?: string;
}

/**
 * Complete model metadata with active version and version history.
 * Maps to backend JobModelMetaDataView.
 */
export interface Model3D {
  id: string;
  estimateId: string;
  customerId?: string;
  status: string;
  activeProperties: PsetDefinition[];
  groupingDefinition: string[];
  selectedItemTypes: string[];
  activeVersion: ActiveModelVersion;
  versions: ModelVersionConfig[];
  newestAvailableVersion: ConnectFileVersion | null;
  /** Client-only: the base TC file version shown on the left side of the update dialog arrow.
   *  Captured when the notification first appears; preserved across version changes. */
  baseVersionDetails?: ConnectFileVersion | null;
}

export interface Model3DWithVersionsExpansionState extends Model3D {
  isVersionsRowExpanded: boolean;
}

export enum StatusType {
  None,
  InProgress,
  Complete,
}

export const MODEL_3D_ACCEPTED_FILE_EXTENSIONS = ['ifc', 'skp', 'rvt', 'tekla'];
