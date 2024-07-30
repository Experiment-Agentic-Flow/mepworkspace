import { AnnotationGroupUser } from '../server/annotation-domain/annotation-group';
import { LegacyAnnotation } from './legacy-annotation.model';

/** @deprecated use AnnotationGroup instead */
export interface LegacyAnnotationGroup {
  id: string;
  drawingId: string;
  estimateId: string;
  estimateLineItemId: string;
  annotations: LegacyAnnotation[];
  measureType?: string;
  detailScaleMultiplier?: number;
  workspaceId?: string;
  user?: AnnotationGroupUser;
  multiPageId?: string;
  subJobId?: string;
  totalIsoLength?: number;
  description?: string;
  customDescription?: string;
  order: number;
}

export interface AnnotationGroupSaveObjectRequest {
  annotationGroup: LegacyAnnotationGroup;
  crudOperation: CrudOperation;
}

export type AnnotationGroupSaveObject = AnnotationGroupSaveObjectRequest & {
  actionType: ActionType;
};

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
  setOrder = 'setOrder',
}
