export interface JobReviewPublishModel {
  id: number;
  manufacturer: string;
  productName: string;
  componentName: string;
  header: { name: string; isDb: boolean }[];
  before: { name: string }[];
  after: { name: string }[];
  status: { state: string }[];
  authorisingAgent: { name: string }[];
  notes: { note: string}[];
}
