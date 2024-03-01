/**
 * @deprecated Use one of the following instead:
 * * `AnnotationType` from `shared/estimating/annotations/model`
 * * `MiscFabricType` from `shared/estimating/graphical-takeoff/model`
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
 * @deprecated Use one of the following instead:
 * * `AnnotationGroupType` from `shared/estimating/annotations/model`
 * * `MiscFabricGroupType` from `shared/estimating/graphical-takeoff/model`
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
