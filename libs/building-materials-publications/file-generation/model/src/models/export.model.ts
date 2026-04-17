import { ExportFileStatus } from '../enums';

export type FileStatus = `${ExportFileStatus}`;

export interface Export {
  id: string;
  publicationType: string;
  section: string;
  page: string;
  manufacturerName: string;
  manufacturerUCC: string;
  manufacturerZone?: string;
  tscZone: string;
  issueDate?: string;
  cancelDate: string;
  subtitle?: string;
  status: FileStatus;
  statusDetails?: string;
  changes: boolean;
  changesDetails?: ExportChangesDetails;
  createdAt: string;
  createdByName: string;
  createCount?: number;
  mergeDate?: string;
  mergeCount?: number;
  mergedByName?: string;
  formatName: string;
  fieldSetName: string;
  fileName?: string;
}

export interface ExportChangesDetails {
  increase: number;
  decrease: number;
  new: number;
  changed: number;
}

export interface ExportParameters {
  selectionId: number;
  manufacturerName: string;
  publicationType: string;
  formatId: number;
  fieldSetId: number;
  section?: string;
  page?: string;
  tscZone?: string;
  manufacturerZone?: string;
  manufacturerUCC: string;
  issueDate?: string;
  cancelDate: string;
  subtitle?: string;
  endDocumentNote?: string;
  endPageNote?: string;
}
