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
  addToRun = 'addToRun',
  includeCount = 'includeCount',
  excludeCount = 'excludeCount',
  deletePoint = 'deletePoint',
  modifiedAnnotations = 'modifiedAnnotations',
  split = 'split',
  merge = 'merge',
  addPoint = 'addPoint',
  linkedViewUpdate = 'linkedViewUpdate',
  linkedViewDelete = 'linkedViewDelete',
  setOrder = 'setOrder',
  workspaceDeleted = 'workspaceDeleted',
  groupCreated = 'groupCreated',
  paste = 'paste',
  lock = 'lock',
  unlock = 'unlock',
  workspaceScaleChanged = 'workspaceScaleChanged',
}
