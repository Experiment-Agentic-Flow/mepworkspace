import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Legend } from './legend-model';
import { StatusType } from './status-type';

export interface Drawing {
  id: string;
  userId: string;
  name: string;
  originalFileName: string;
  /**
   * SVG path is available for all drawings created BEFORE ~Mar 2023 (implementation of HON-19022).
   */
  imagePath?: string;
  /**
   * PNG path is available for all drawings created AFTER ~Feb 2022 (implementation of HON-13218) regardless of the
   * original upload format. It is also available for all drawings migrated from the old LiveCount Cloud.
   */
  pngPath?: string;
  /**
   * PDF path is available for drawings created AFTER ~Mar 2023 (implementation of HON-19022) where the originally
   * uploaded file was a PDF.
   */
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
  /**
   * Possible values:
   * * `undefined` if scale detection has not run (yet) for this drawing
   * * `"DETECTED_SCALE_NAME_NOT_FOUND"` if scale detection ran but a scale could not be found
   * * the name of the detected scale if a scale was found (e.g. `"1/32\" = 1'"`)
   */
  detectedScaleName: string;
  /**
   * `true` if a user has verified the detected scale, `false` otherwise.
   */
  isScaleDetectionVerified: boolean;
  isDigitalDrawing: boolean;
  isNoDrawing: boolean;
  status: StatusType;
  hasAnnotations: boolean;
  transformMatrix?: TransformMatrix;
  legend?: Legend;
  connectFileId?: string;
  versionNumber?: number;
  versionText?: string;
  activeVersionId?: string;
  numberText?: string;
  classification?: DrawingClassification;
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

/**
 * This value is set as the `detectedScaleName` for drawings where scale detection ran, but a scale could not be found.
 */
export const DETECTED_SCALE_NAME_NOT_FOUND = 'DETECTED_SCALE_NAME_NOT_FOUND';

export type DrawingPatch = Partial<
  Pick<
    Drawing,
    | 'connectFileId'
    | 'isScaleDetectionVerified'
    | 'legend'
    | 'name'
    | 'numberText'
    | 'rotation'
    | 'status'
    | 'transformMatrix'
    | 'versionText'
  >
>;

export interface DrawingClassification {
  documentType: string;
  discipline: string;
  subcategory: string;
  region: string;
  reasoning: string;
}
