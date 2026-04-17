export interface Manufacturer {
  docSelectKey: number;
  publicationKey: number;
  publicationType: string;
  manufacturerName: string;
  manufacturerUCC: string;
  formatId: number;
  formatName: string;
  fieldSetId: number;
  fieldSetName: string;
  tscZone: string;
  manufacturerZone: string;
  section: string;
  page: string;
  subtitle?: string;
  issueDate?: string;
  cancelDate?: string;
  endDocumentNote?: string;
  endPageNote?: string;
}
