export class AnnotationsConstants {
  /** @deprecated Use `AnnotationGroupType` from `shared/estimating/annotations/model` instead. */
  static GROUP_TYPE = {
    areaAnnotation: 'areaAnnotation',
    arrow: 'arrow',
    calibrationLine: 'calibrationLine',
    circle: 'circle',
    connectedLine: 'connectedLine',
    connectedPolygon: 'connectedPolygon',
    polygonCircle: 'polygonCircle',
    dimensionLine: 'dimensionLine',
    highlighter: 'highlighter',
    highlighterLine: 'highlighterLine',
    linkedView: 'linkedView',
    pointGroup: 'pointGroup',
    rectangle: 'rectangle',
    rectangleWorkspace: 'rectangleWorkspace',
    searchBox: 'searchBox',
    stickyNote: 'stickyNote',
    legend: 'legend',
    searchResults: 'searchResults',
    polygonWorkspace: 'polygonWorkspace',
    polygonWorkspaceCircle: 'polygonWorkspaceCircle',
    secondarySearchAreaRectangle: 'secondarySearchAreaRectangle',
    drawReviewResult: 'drawReviewResult',
    pointGroupDrawingCompare: 'pointGroupDrawingCompare',
  };

  /** @deprecated Use `AnnotationType` from `shared/estimating/annotations/model` instead. */
  static TYPE = {
    circle: 'circle',
    line: 'line',
    circleReview: 'circleReview',
  };

  static OBJECT_CONSTANTS = {
    DEFAULT: {
      RADIUS: 8,
    },
    MIN: {
      RADIUS: 1,
      STROKE_WIDTH: 1,
    },
    MAX: {
      LINE_STROKE_WIDTH: 50,
      DRAWING_NAME_LENGTH: 250,
      DRAWING_RENAME_LENGTH: 256,
      POINT_TEXT_LENGTH: 26,
    },
  };
}
