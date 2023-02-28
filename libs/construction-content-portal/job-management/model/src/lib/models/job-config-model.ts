export interface JobConfigurationModel {
  id: number;
  importedFileHeader: string;
  sampleValue: string;
  mappedTo: string;
  businessRule: string;
  notes: string;
  mapStatus: string;
  approvalStatus: boolean
}
