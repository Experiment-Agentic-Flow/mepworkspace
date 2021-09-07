import { Scale } from "./scale-model";
import { StatusType } from "./status-type";

export interface Drawing {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  imagePath: string;
  thumbnailPath: string;
  estimateId: string;
  scaleId: string;
  rotation: number;
  drawingStatus: string;
  pageNumber: number;
  order: number;
  isConverting: boolean;
  createdDate: string;
  scale: Scale;
  isDigitalDrawing: boolean;
  isNoDrawing: boolean;
  status: StatusType;
  hasAnnotations: boolean;
}

export class DrawingViewModel implements Drawing  {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  imagePath: string;
  thumbnailPath: string;
  estimateId: string;
  scaleId: string;
  rotation: number;
  drawingStatus: string;
  pageNumber: number;
  order: number;
  isConverting: boolean;
  createdDate: string;
  scale: Scale;
  isDigitalDrawing: boolean;
  isNoDrawing: boolean;
  status: StatusType;
  hasAnnotations: boolean;
}
