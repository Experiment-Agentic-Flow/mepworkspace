import { AnnotationGroup } from '../server/annotation-domain/annotation-group';

export interface AnnotationGroupSaveObjectRequest {
  annotationGroup: AnnotationGroup;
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
  updateTakeoffSagaWorkflow = 'updateTakeoffSagaWorkflow',
}
