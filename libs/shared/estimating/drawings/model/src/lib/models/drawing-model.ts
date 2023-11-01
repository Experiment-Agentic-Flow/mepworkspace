import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Legend } from './legend-model';
import { StatusType } from './status-type';

export interface Drawing {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  /** svg image path */
  imagePath?: string;
  pngPath?: string;
  pdfPath?: string;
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
  transformMatrix?: TransformMatrix;
  legend?: Legend;
  connectFileId?: string;
}

/**
 * The transformation matrix is described by:
 * * a c tx
 * * b d ty
 * * 0 0 1
 */
export interface TransformMatrix {
  /** (m11) Horizontal scaling. A value of 1 results in no scaling. */
  a: number;
  /** (m12) Vertical skewing. */
  b: number;
  /** (m21) Horizontal skewing. */
  c: number;
  /** (m22) Vertical scaling. A value of 1 results in no scaling. */
  d: number;
  /** (dx) (e) Horizontal translation (moving). */
  tx: number;
  /** (dy) (f) Vertical translation (moving). */
  ty: number;
}
