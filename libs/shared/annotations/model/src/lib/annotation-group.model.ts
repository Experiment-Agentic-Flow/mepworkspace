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
  user?: AnnotationUser;
  type?: AnnotationType;
}

export interface AnnotationUser {
  id: string;
  name: string;
}

export enum AnnotationType {
  Linked = 'Linked',
  Unlinked = 'Unlinked',
  NonTakeoff = 'NonTakeoff',
  Workspace = 'Workspace'
}
