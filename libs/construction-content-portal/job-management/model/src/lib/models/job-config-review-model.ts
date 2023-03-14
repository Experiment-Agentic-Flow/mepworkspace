export interface JobConfigurationReviewModel {
  id: number;
  propertyGroup: string;
  importedFileHeader: string;
  sampleValue: string;
  mappedTo: string;
  businessRule: string;
  notes: string;
  mapStatus: string;
  approvalStatus: boolean
}
