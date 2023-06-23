export interface CanvasObject {
  type: CANVAS_OBJECT_TYPE;
  version?: number;
  originX?: string;
  originY?: string;
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeDashArray?: any;
  strokeLineCap?: string;
  strokeLineJoin?: string;
  strokeMiterLimit?: number;
  radius?: number;
  scaleX?: number;
  scaleY?: number;
  angle?: number;
  flipX?: boolean;
  flipY?: boolean;
  opacity?: number;
  shadow?: any;
  visible?: boolean;
  clipTo?: any;
  backgroundColor?: string;
  fillRule?: string;
  paintFirst?: string;
  globalCompositeOperation?: any;
  transformMatrix?: any;
  skewX?: number;
  skewY?: number;
  text?: string;
  fontSize?: string;
  fontFamily?: string;
  drawingId?: string;
  jobId?: string;
  id: string;
  userId?: string;
  userName?: string;
  groupId?: string;
  groupType?: CANVAS_OBJECT_GROUP_TYPE;
  takeoffId?: string;
  workspaceId?: string;
  ordinal?: number;
  adder?: number;
  apprentice?: boolean;
  counted?: boolean;
  elevation?: number;
  rawLength?: number;
  length?: number;
  locked?: boolean;
  totalIsoLength?: number;
  detailScaleMultiplier?: any;
  isIsometric?: boolean;
  linePattern?: any;
  hidden?: boolean;
  baseStroke?: string;
  baseVertexStroke?: string;
  baseFill?: string;
  baseStrokeDashArray?: null;
  styleId?: string;
  layerId?: string;
  pointText?: string;
  layer?: string;
  industry?: string;
  lineEnding?: string;
  takeoffItem?: any;
  x1?: number;
  x2?: number;
  y1?: number;
  y2?: number;
  multiPageId?: string;
  subJobId?: string;
}

/**
 * @deprecated Use `AnnotationType` from `shared/estimating/annotations/model` instead.
 * Some non-annotations types (such as "group") will be defined in a separate enum of CanvasObjectType that extends
 * AnnotationType as part of HON-20854.
 */
export enum CANVAS_OBJECT_TYPE {
  amorphousVertex = 'amorphousVertex',
  circle = 'circle',
  group = 'group',
  line = 'line',
  path = 'path',
  polygon = 'polygon',
  polygonWorkspace = 'polygonWorkspace',
  polyVertex = 'polyVertex',
  rect = 'rect',
  rectangleWorkspace = 'rectangleWorkspace',
  stickyNote = 'stickyNote',
  triangle = 'triangle',
}

/**
 * @deprecated Use `AnnotationGroupType` from `shared/estimating/annotations/model` instead.
 * Some non-annotations group types (such as "pointGroupDrawingCompare") will be defined in a separate enum of
 * CanvasObjectType that extends AnnotationType as part of HON-20854.
 */
export enum CANVAS_OBJECT_GROUP_TYPE {
  connectedLine = 'connectedLine',
  pointGroup = 'pointGroup',
  rectangle = 'rectangle',
  circle = 'circle',
  polygon = 'polygon',
  highlighterLine = 'highlighterLine',
  highlighter = 'highlighter',
  arrowLine = 'arrow',
  calibrationLine = 'calibrationLine',
  connectedPolygon = 'connectedPolygon',
  areaAnnotation = 'areaAnnotation',
  dimensionLine = 'dimensionLine',
  linkedView = 'linkedView',
  polygonWorkspace = 'polygonWorkspace',
  rectangleWorkspace = 'rectangleWorkspace',
  polygonCircle = 'polygonCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  searchResults = 'searchResults',
  searchBox = 'searchBox',
  stickyNote = 'stickyNote',
  legend = 'legend',
  drawReviewResult = 'drawReviewResult',
  secondarySearchAreaRectangle = 'secondarySearchAreaRectangle',
  pointGroupDrawingCompare = 'pointGroupDrawingCompare',
}

export interface StyleProperties {
  groupId: string;
  objectId: string;
  layerId: string;
  styleId: string;
  baseStroke: string;
  baseVertexStroke: string;
  baseFill: string;
  baseStrokeDashArray?: Array<number>;
  strokeWidth: number;
  radius: number;
  pointText?: string;
}

export interface TakeoffProperties {
  targetId: string;
  objectId: string;
  groupId: string;
  takeoffId: string;
  takeoffItem: any;
  counted: boolean;
  adder: number;
  elevation: number;
  length: number;
  isIsometric: boolean;
  pointText?: string;
}

export interface TextProperties {
  objectId: string;
  groupId: string;
  text: string;
  fontSize: string;
  fontFamily: string;
}
