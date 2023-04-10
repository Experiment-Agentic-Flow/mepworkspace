import { ObjectConnectionIds } from '@hcworkspace/shared/canvas-framework/util';
import { TransformMatrix } from '@hcworkspace/shared/estimating/drawings/model';

export interface Annotation {
  id: string;
  adder?: number;
  angle?: number;
  area?: number;
  backgroundColor: string;
  baseFill?: string;
  baseStroke?: string;
  baseStrokeDashArray: number[];
  baseVertexStroke?: string;
  clipTo: string;
  connectionIds: ObjectConnectionIds[];
  counted?: boolean;
  detailScale: string;
  detailScaleMultiplier?: number;
  drawingId: string;
  elevation?: number;
  endAngle?: number;
  fill?: string;
  fillRule: string;
  flipX?: boolean;
  flipY?: boolean;
  globalCompositeOperation: string;
  groupId: string;
  groupType: string;
  height?: number;
  hidden?: boolean;
  isIsometric?: boolean;
  totalIsoLength?: number;
  left?: number;
  length?: number;
  linePattern: any;
  locked?: boolean;
  opacity?: number;
  ordinal?: number;
  originX: string;
  originY: string;
  paintFirst: string;
  radius?: number;
  rawLength?: number;
  scaleX?: number;
  scaleY?: number;
  shadow: string;
  skewX?: number;
  skewY?: number;
  startAngle?: number;
  stroke?: string;
  strokeDashArray?: string;
  strokeDashOffset?: number;
  strokeLineCap: string;
  strokeLineJoin: string;
  strokeMiterLimit?: number;
  strokeWidth?: number;
  supportHover?: boolean;
  takeoffId: string;
  // Start: for note annotation
  text?: string;
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  fontStyle?: string;
  lineHeight?: number;
  underline?: boolean;
  overline?: boolean;
  linethrough?: boolean;
  textAlign?: string;
  textBackgroundColor?: string;
  charSpacing?: number;
  minWidth?: number;
  splitByGrapheme?: boolean;
  // End: for note annotation
  top?: number;
  transformMatrix: string;
  type: string;
  description?: string;
  customDescription?: string;
  userName?: string;
  version?: number;
  vertexStroke?: string;
  visible?: boolean;
  width?: number;
  workspaceId?: string;
  highlighterPath?: string;
  styleId?: string;
  circleStyle?: string;
  symbolPointId?: string;
  label?: string;
  layerId?: string;
  pointText?: string;
  multiDrawingLink?: MultiDrawingLink;
  linkedView?: LinkedView;
  multiPageId?: string;
  subJobId?: string;
  objects?: any;
  points?: { x: number; y: number }[];
}

export interface MultiDrawingLink {
  linkRevisionId: string;
  linkDrawingName: string;
  linkGroupId: string;
  linkPointId: string;
  thisRevisionId: string;
  thisDrawingName: string;
  allCounts: DrawingCount[];
}

export interface DrawingCount {
  revisionId: string;
  linkPointId: string;
  groupId: string;
  drawingName: string;
  length: number;
  count: number;
  segment: number;
}

export interface LinkedView {
  linkedViewPartnerGroupId: string;
  viewport: TransformMatrix;
  linkedViewPartnerDrawingName?: string;
  linkedViewPartnerDrawingId: string;
}

export interface AnnotationPropertiesToUpdate {
  groupId: string;
  selectedAnnotationIds?: string[];
  baseStroke?: string;
  baseVertexStroke?: string;
  baseFill?: string;
  baseStrokeDashArray?: number[];
  strokeWidth?: number;
  styleId?: string;
  pointText?: string;
  circleStyle?: string;
  opacity?: number;
  strokeDashArray?: number[];
  symbolPointId?: string;
  radius?: number;
  linePattern?: any;
  customDescription?: any;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
}
