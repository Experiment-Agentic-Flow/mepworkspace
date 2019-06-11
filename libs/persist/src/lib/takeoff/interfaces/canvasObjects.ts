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
  isoLength?: number;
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
  layer?: string;
  industry?: string;
  lineEnding?: string;
  takeoffItem?: any;
  x1?: number;
  x2?: number;
  y1?: number;
  y2?: number;
}

export interface AuditTrailRecord {
  id: string; //matches groupId in canvasObject
  takeoffId: string;
  materialIcon: string;
  systemId: string;
  systemName: string;
  systemColor: string;
  styleId: string;
  picklistId: string;
  itemId: string;
  fittingEntryId: string;
  sizeId: string;
  quantity: number;
  unitPrice: number;
  unitLabor: number;
  priceTotal: number;
  laborTotal: number;
  estimateId: string;
  drawingName: string;
  materialName: string;
  itemType: string;
  userQuantityEdit: boolean;
  manufacturerName: string;
}

export enum CANVAS_OBJECT_TYPE {
  amorphousVertex = 'amorphousVertex',
  line = 'line',
  rect = 'rect',
  circle = 'circle'
}

export enum AUDIT_DATA_TYPE {
  takeoff = 'takeoff',
  auditTrail = 'auditTrail'
}


export enum CANVAS_OBJECT_GROUP_TYPE {
  connectedLine = 'connectedLine',
  pointGroup = 'pointGroup',
  rectangle = 'rectangle',
  circle = 'circle',
  polygon = 'polygon',
  highlighter = 'highlighter',
  arrowLine = 'arrowLine',
  calibrationLine = 'calibrationLine',
  connectedPolygon = 'connectedPolygon',
  dimensionLine = 'dimensionLine',
  linkedView = 'linkedView',
  rectangleWorkspace = 'rectangleWorkspace',
  searchResults = 'searchResults',
  searchBox = 'searchBox',
  stickyNote = 'stickyNote'
}

export interface StyleProperties {
  groupId: string,
  objectId: string,
  layerId: string,
  styleId: string,
  baseStroke: string,
  baseVertexStroke: string,
  baseFill: string,
  baseStrokeDashArray?: Array<number>,
  strokeWidth: number,
  radius: number
}

export interface TakeoffProperties {
  targetId: string,
  objectId: string,
  groupId: string,
  takeoffId: string,
  takeoffItem: any,
  counted: boolean,
  adder: number,
  elevation: number,
  length: number,
  isIsometric: boolean
}

export interface TextProperties {
  objectId: string,
  groupId: string,
  text: string
  fontSize: string,
  fontFamily: string
}
