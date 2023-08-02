export class AnnotationsConstants {
  /**
   * @deprecated Use one of the following instead:
   * * `AnnotationGroupType` from `shared/estimating/annotations/model`
   * * `MiscFabricGroupType` from `shared/estimating/graphical-takeoff/model`
   */
  static GROUP_TYPE = {
    areaAnnotation: 'areaAnnotation',
    arrow: 'arrow',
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
    stickyNote: 'stickyNote',
    searchResults: 'searchResults',
    polygonWorkspace: 'polygonWorkspace',
    polygonWorkspaceCircle: 'polygonWorkspaceCircle',
    secondarySearchAreaRectangle: 'secondarySearchAreaRectangle',
    drawReviewResult: 'drawReviewResult',
  };

  /**
   * @deprecated Use one of the following instead:
   * * `AnnotationType` from `shared/estimating/annotations/model`
   * * `MiscFabricType` from `shared/estimating/graphical-takeoff/model`
   */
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
