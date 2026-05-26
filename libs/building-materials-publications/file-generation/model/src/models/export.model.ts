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
  formatId: number;
  fieldSetId: number;
  publicationType?: string;
  manufacturerName: string;
  subtitle?: string;
  section?: string;
  page?: string;
  issueDate?: string;
  cancelDate: string;
  tscZone?: string;
  manufacturerZone?: string;
  manufacturerUCC: string;
  endDocumentNote?: string;
  endPageNote?: string;
}

export interface CreateExportResponse {
  exportId: string;
}

export interface CreateExportError {
  errorMessage: string;
  formFieldsErrors?: Record<string, string[]>;
}

export interface MergeExportResponse {
  id: string;
}
