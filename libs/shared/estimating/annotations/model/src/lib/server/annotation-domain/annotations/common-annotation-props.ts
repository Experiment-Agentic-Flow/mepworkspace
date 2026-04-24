import { AnnotationType } from '../enums/annotation-type';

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
  originX: string;
  originY: string;
  width?: number;
  height?: number;
  scaleX?: number;
  scaleY?: number;
  angle?: number;
  /** stroke color */
  baseStroke?: string;
  strokeWidth?: number;
  opacity: number;
  /** @remarks All annotations support lock (and unlock) as described in HON-20144. */
  locked: boolean;
  /**
   * `false` if the annotation was soft deleted, `true` otherwise
   * @remark This should always be the opposite of `hidden`. One of the properties is redundant.
   */
  visible: boolean;
  /**
   * `true` if the annotation was soft deleted, `false` otherwise
   * @remark This should always be the opposite of `visible`. One of the properties is redundant.
   */
  hidden: boolean;
  /** @remark `undefined` also means it is is not isometric */
  isIsometric?: boolean;
  version: number;
};

export const LATEST_ANNOTATION_VERSION = 1;

export type CommonCircleAnnotationProps = CommonAnnotationProps & {
  type: AnnotationType.circle;
  radius: number;
  baseFill: string;
  baseVertexStroke: string;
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
  /** scaled area */
  area: number;
  /** scaled perimeter */
  length: number;
  /** unscaled perimeter in pixels */
  rawLength: number;
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray: number[];
  points: { x: number; y: number }[];
};

export type CommonTakeoffAnnotationProps = CommonAnnotationProps & {
  takeoffId?: string;
};

export type CommonCountableAnnotationProps = CommonAnnotationProps & {
  counted?: boolean;
};

export type CommonConnectedAnnotationProps = CommonAnnotationProps & { connectionIds?: ObjectConnectionIds[] };

export interface ObjectConnectionIds {
  /**
   * Denotes which end of the line is attached to the object:
   * * start
   *    * denotes the attached line *starts* from the object
   *    * `line.x1` and `line.y1` should match `object.left` and `object.top` respectively
   * * end
   *    * denotes the attached line *ends* at the object
   *    * `line.x2` and `line.y2` should match `object.left` and `object.top` respectively
   */
  attach: 'start' | 'end';
  lineId: string;
  mirrorObjId?: string;
}

export type CommonWorkspaceAnnotationProps = CommonAnnotationProps & {
  label: string;
  detailScale: WorkspaceDetailScale;
};

export type WorkspaceDetailScale = {
  id: string;
  name: string;
  screenLength: number;
  screenUoM: WorkspaceDetailScaleUnitOfMeasure;
  drawingId: string;
  drawingLength: number;
  drawingUoM: WorkspaceDetailScaleUnitOfMeasure;
  order: number;
  scaleType: number; // TODO: enum for scale type
};

export type WorkspaceDetailScaleUnitOfMeasure = {
  id: string;
  name: string;
  abbreviation: string;
  isMetric: boolean;
};

/**
 * In a multi-page (multi-drawing) run, a continuation point is the start and
 * end point that links to the rest of the run on another page (drawing).
 */
export type CommonContinuationPointProps = CommonAnnotationProps & {
  multiDrawingLink?: MultiDrawingLink;
};

export type MultiDrawingLink = {
  /** drawing id */
  linkRevisionId: string;
  linkDrawingName: string;
  linkPointId: string;
  linkGroupId: string;
  /** drawing id */
  thisRevisionId: string;
  thisDrawingName: string;
  allCounts: DrawingCount[];
};

export type DrawingCount = {
  /** drawing id */
  revisionId: string;
  linkPointId: string;
  groupId: string;
  drawingName: string;
  length: number;
  count: number;
  segment: number;
};

export const PENDING_MULTI_DRAWING_LINK_ID = 'PENDING';

export type CommonPointTextProps = {
  pointText?: string;
  pointTextBackground?: string;
  pointTextColor?: string;
};

export type EndPoint = {
  name: string;
  adder?: number;
};
export const DEFAULT_POINT_TEXT_BACKGROUND = '#ffffff';
export const DEFAULT_POINT_TEXT_COLOR = '#000000';
