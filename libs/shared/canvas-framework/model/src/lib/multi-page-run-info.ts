import { Annotation, DrawingCount, MultiDrawingLink } from '@hcworkspace/shared/estimating/annotations/model';

export interface MultiPageRunInfo {
  drawingCounts: DrawingCount[];
  drawingName: MultiDrawingLink['linkDrawingName'];
  groupId: MultiDrawingLink['linkGroupId'];
  groupType: Annotation['groupType'];
  isNew: boolean;
  linkPointId: MultiDrawingLink['linkPointId'];
  multiPageId: Annotation['multiPageId'];
  revisionId: MultiDrawingLink['linkRevisionId'];
  additionOptions: Partial<{
    baseFill: Annotation['baseFill'];
    baseStroke: Annotation['baseStroke'];
    baseStrokeDashArray: Annotation['baseStrokeDashArray'];
    baseVertexStroke: Annotation['baseVertexStroke'];
    circleStyle: Annotation['circleStyle'];
    customDescription: Annotation['customDescription'];
    description: Annotation['description'];
    detailScaleMultiplier: Annotation['detailScaleMultiplier'];
    elevation: Annotation['elevation'];
    fill: Annotation['fill'];
    jobId: string;
    jobName: string;
    layerId: Annotation['layerId'];
    linePattern: Annotation['linePattern'];
    opacity: Annotation['opacity'];
    ordinal: Annotation['ordinal'];
    pointText: Annotation['pointText'];
    radius: Annotation['radius'];
    stroke: Annotation['baseStroke'];
    strokeDashArray: Annotation['baseStrokeDashArray'];
    strokeWidth: Annotation['strokeWidth'];
    styleId: Annotation['styleId'];
    symbolPointId: Annotation['symbolPointId'];
    takeoffId: Annotation['takeoffId'];
    vertexStroke: Annotation['baseVertexStroke'];
    workspaceId: Annotation['workspaceId'];
  }>;
}
