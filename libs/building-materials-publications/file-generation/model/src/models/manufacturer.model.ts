export interface Manufacturer {
  id: string;
  publicationType: string;
  formatName: string;
  formatId: number;
  fieldSetName: string;
  fieldSetId: number;
  section: string;
  page: string;
  manufacturerName: string;
  subtitle?: string;
  manufacturerUCC: string;
  tscZone: string;
  manufacturerZone: string;
  issueDate?: string;
}
