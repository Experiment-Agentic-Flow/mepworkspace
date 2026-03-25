export interface Manufacturer {
  id: string;
  publicationType: string;
  formatName: string;
  fieldSetName: string;
  section: string;
  page: number;
  manufacturerName: string;
  subtitle?: string;
  manufacturerUCC: string;
  tscZone: string;
  manufacturerZone: string;
  issueDate?: string;
}
