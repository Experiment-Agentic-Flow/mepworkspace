import { Scale } from "./scale-model";

export interface Drawing {
  id: string;
  name: string;
  drawingStatus: string;
  drawingType: string;
  uploaded: string;
  scale: Scale;
  revisions: any[];
  jobId: string;
  isConverting: boolean;
  deleted: boolean;
  order: string;
}
