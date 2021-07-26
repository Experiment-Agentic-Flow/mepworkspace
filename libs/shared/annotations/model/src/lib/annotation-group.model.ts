import { Annotation } from "./annotation.model";

export interface AnnotationGroup {
  id: string;
  drawingId: string;
  estimateId: string;
  estimateLineItemId: string;
  annotations: Annotation[];
  measureType: string;
  detailScaleMultiplier?: number;
  workspaceId?: string;
}
