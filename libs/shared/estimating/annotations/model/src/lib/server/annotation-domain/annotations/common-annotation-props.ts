import { AnnotationType } from '../types/annotation-type';

export type CommonAnnotationProps = {
  id: string;
  groupId: string;
  drawingId: string;
  styleId: string;
  layerId: string;
  /** position on the X axis */
  left: number;
  /** position on the Y axis */
  top: number;
  /** @remarks All annotations support lock (and unlock) as described in HON-20144. */
  originX: string;
  originY: string;
  angle?: number;
  locked: boolean;
  /** @remark `undefined` also means it is is not isometric */
  isIsometric?: boolean;
};

export type CommonCircleAnnotationProps = CommonAnnotationProps & {
  type: AnnotationType.circle;
  radius: number;
};

export type CommonLineAnnotationProps = CommonAnnotationProps & {
  type: AnnotationType.line;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  length: number;
};

export type CommonPolygonAnnotationProps = CommonAnnotationProps & {
  type: AnnotationType.polygon;
  /** scaled perimeter */
  area: number;
  /** scaled perimeter */
  length: number;
  /** unscaled perimeter in pixels */
  rawLength: number;
};

export type CommonTakeoffAnnotationProps = CommonAnnotationProps & {
  takeoffId?: string;
};

export type CommonCountableAnnotationProps = CommonAnnotationProps & {
  counted?: boolean;
};

/**
 * In a multi-page (multi-drawing) run, a continuation point is the start and
 * end point that links to the rest of the run on another page (drawing).
 */
export type CommonContinuationPointProps = CommonAnnotationProps & {
  multiDrawingLink?: MultiDrawingLinkInfo;
};

export type MultiDrawingLinkInfo = {
  linkRevisionId: string;
  linkDrawingName: string;
  linkPointId: string;
  linkGroupId: string;
  thisRevisionId: string;
  thisDrawingName: string;
  allCounts: DrawingCount[];
};

export type DrawingCount = {
  revisionId: string;
  linkPointId: string;
  groupId: string;
  drawingName: string;
  length: number;
  count: number;
  segment: number;
};

export const PENDING_MULTI_DRAWING_LINK_ID = 'PENDING';
