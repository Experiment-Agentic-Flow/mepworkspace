import {
  Annotation,
  AnnotationWith,
  DrawingCount,
  MultiDrawingLink,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export interface MultiPageRunInfo {
  drawingCounts: DrawingCount[];
  drawingName: MultiDrawingLink['linkDrawingName'];
  groupId: MultiDrawingLink['linkGroupId'];
  groupType: Annotation['groupType'];
  isNew: boolean;
  linkPointId: MultiDrawingLink['linkPointId'];
  multiPageId: UngroupedAnnotation['multiPageId'];
  revisionId: MultiDrawingLink['linkRevisionId'];
  additionOptions: Partial<{
    baseFill: AnnotationWith<'baseFill'>['baseFill'];
    baseStroke: Annotation['baseStroke'];
    baseStrokeDashArray: AnnotationWith<'baseStrokeDashArray'>['baseStrokeDashArray'];
    baseVertexStroke: AnnotationWith<'baseVertexStroke'>['baseVertexStroke'];
    circleStyle: AnnotationWith<'circleStyle'>['circleStyle'];
    customDescription: UngroupedAnnotation['customDescription'];
    annotationTag: UngroupedAnnotation['annotationTag'];
    description: UngroupedAnnotation['description'];
    detailScaleMultiplier: UngroupedAnnotation['detailScaleMultiplier'];
    elevation: AnnotationWith<'elevation'>['elevation'];
    fill: AnnotationWith<'baseFill'>['baseFill'];
    layerId: Annotation['layerId'];
    linePattern: AnnotationWith<'linePattern'>['linePattern'];
    opacity: Annotation['opacity'];
    ordinal: AnnotationWith<'ordinal'>['ordinal'];
    pointText: AnnotationWith<'pointText'>['pointText'];
    pointTextBackground: AnnotationWith<'pointTextBackground'>['pointTextBackground'];
    pointTextColor: AnnotationWith<'pointTextColor'>['pointTextColor'];
    radius: AnnotationWith<'radius'>['radius'];
    stroke: Annotation['baseStroke'];
    strokeDashArray: AnnotationWith<'baseStrokeDashArray'>['baseStrokeDashArray'];
    strokeWidth: Annotation['strokeWidth'];
    styleId: Annotation['styleId'];
    symbolPointId: AnnotationWith<'symbolPointId'>['symbolPointId'];
    takeoffId: AnnotationWith<'takeoffId'>['takeoffId'];
    vertexStroke: AnnotationWith<'baseVertexStroke'>['baseVertexStroke'];
    workspaceId: UngroupedAnnotation['workspaceId'];
  }>;
}
