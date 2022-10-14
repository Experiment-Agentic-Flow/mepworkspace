import { Annotation } from './annotation.model';

export interface AnnotationGroup {
  id: string;
  drawingId: string;
  estimateId: string;
  estimateLineItemId: string;
  annotations: Annotation[];
  measureType?: string;
  detailScaleMultiplier?: number;
  workspaceId?: string;
  user?: AnnotationUser;
  multiPageId?: string;
  subJobId?: string;
  totalIsoLength?: number;
  description?: string;
  customDescription?: string;
}

export interface AnnotationUser {
  id: string;
  name: string;
}

export interface AnnotationGroupSaveObject {
  annotationGroup: AnnotationGroup;
  crudOperation: CrudOperation;
  actionType: ActionType;
}

export enum CrudOperation {
  delete = 'delete',
  save = 'save',
}

export enum ActionType {
  split = 'split',
  merge = 'merge',
  addPoint = 'addPoint',
  linkedViewUpdate = 'linkedViewUpdate',
  linkedViewDelete = 'linkedViewDelete',
}
