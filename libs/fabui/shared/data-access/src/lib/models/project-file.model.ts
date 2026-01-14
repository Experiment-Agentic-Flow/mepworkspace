// *** IMPORTANT ***
// This shared/data-access model iscurrently only used by the Sandbox projects-demo component and will be dropped in the future.

/**
 * Project File Model
 * Represents a fabrication project file in the system
 */

export enum ProjectFileStatus {
  Active = 'active',
  Archived = 'archived',
}

export enum ProjectFileSource {
  Local = 'local',
  TrimbleConnect = 'trimble-connect',
  Autodesk = 'autodesk',
}

export enum ProjectFileType {
  Ifc = 'ifc',
  Trb = 'trb',
  Rvt = 'rvt',
  Dwg = 'dwg',
  Pdf = 'pdf',
}

export interface ProjectFile {
  id: string;
  name: string;
  type: ProjectFileType;
  size: number;
  uploadDate: string;
  uploadedBy: string;
  version?: string;
  source: ProjectFileSource;
  status: ProjectFileStatus;
  selected?: boolean;
}
