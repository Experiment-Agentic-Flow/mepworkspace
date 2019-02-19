import { Scale } from "./scale-model";

export interface Drawing {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  imagePath: string;
  thumbnailPath: string;
  estimateId: string;
  scaleId: string;
  drawingStatus: string;
  pageNumber: number;
  order: number;
  isConverting: boolean;
  createdDate: string;
  scale: Scale;
}
