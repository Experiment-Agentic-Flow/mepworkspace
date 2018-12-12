export interface Drawing {
  id: string;
  name: string;
  drawingStatus: string;
  drawingType: string;
  uploaded: string;
  scale: { name: string };
  revisions: any[];
  jobId: string;
  isConverting: boolean;
  deleted: boolean
}
