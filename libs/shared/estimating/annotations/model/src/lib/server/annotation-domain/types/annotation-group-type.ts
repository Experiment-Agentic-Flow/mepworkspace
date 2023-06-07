export enum AnnotationGroupType {
  // workspace
  rectangularWorkspace = 'rectangleWorkspace',
  polygonWorkspace = 'polygonWorkspace',

  // takeoff
  areaTakeoff = 'areaAnnotation',
  countTakeoff = 'pointGroup',
  lengthTakeoff = 'connectedLine',
  autoCountTakeoff = 'searchResults',

  // non-takeoff
  polygon = 'connectedPolygon',
  rectangle = 'rectangle',
  circle = 'circle',
  note = 'stickyNote',
  arrow = 'arrow',
  lineHighlighter = 'highlighterLine',
  freehandHighlighter = 'highlighter',
  dimension = 'dimensionLine',
  linkedView = 'linkedView',
  stickyNote = "stickyNote"
}
