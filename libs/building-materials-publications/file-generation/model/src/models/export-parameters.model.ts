export interface ExportParameters {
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
  cancelDate?: string;
  subtitle?: string;
  endDocumentNote?: string;
  endPageNote?: string;
}
