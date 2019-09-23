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

export interface AuditTrailRecord
        {
            takeoffId: string;
            id: string; //matches groupId in canvasObject
            quantity: number;
            isValid: boolean;
            systemColor: string;
            systemId: string;
            systemName: string;
            picklistId: string;
            picklistName: string;
            jobItem: boolean;
            itemId: string;
            flatId: string;
            fittingEntryId: string;
            type: string;
            customItem: boolean;
            sizeId: string;
            unitPrice: number;
            unitLabor: number;
            itemName: string;
            materialName: string;
            itemType: string;
            manufacturerName: string;
            userQuantityEdit: boolean;
            drawingName: string;
            estimateId: string;
            priceTotal: number;
            laborTotal: number;
            sortOrder: Date;
            version: number;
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
