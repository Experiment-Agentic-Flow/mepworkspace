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
  connectedPolygon = 'connectedPolygon',
  areaAnnotation = 'areaAnnotation',
  dimensionLine = 'dimensionLine',
  linkedView = 'linkedView',
  polygonWorkspace = 'polygonWorkspace',
  rectangleWorkspace = 'rectangleWorkspace',
  polygonCircle = 'polygonCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  searchResults = 'searchResults',
  stickyNote = 'stickyNote',
  legend = 'legend',
  drawReviewResult = 'drawReviewResult',
  secondarySearchAreaRectangle = 'secondarySearchAreaRectangle',
}
