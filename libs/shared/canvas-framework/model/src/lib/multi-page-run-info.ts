import { Annotation, DrawingCount, MultiDrawingLink } from '@hcworkspace/shared/estimating/annotations/model';

export interface MultiPageRunInfo {
  baseFill: Annotation['baseFill'];
  baseStroke: Annotation['baseStroke'];
  baseVertexStroke: Annotation['baseVertexStroke'];
  description: Annotation['description'];
  drawingCounts: DrawingCount[];
  drawingName: MultiDrawingLink['linkDrawingName'];
  groupId: MultiDrawingLink['linkGroupId'];
  groupType: Annotation['groupType'];
  isNew: boolean;
  layerId: Annotation['layerId'];
  linkPointId: MultiDrawingLink['linkPointId'];
  multiPageId: Annotation['multiPageId'];
  opacity: Annotation['opacity'];
  revisionId: MultiDrawingLink['linkRevisionId'];
  strokeWidth: Annotation['strokeWidth'];
  styleId: Annotation['styleId'];
  takeoffId: Annotation['takeoffId'];
}
