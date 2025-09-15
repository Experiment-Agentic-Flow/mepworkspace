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
  deleteAnnotations = 'deleteAnnotations',
  modifyAnnotations = 'modifyAnnotations',
  commitPendingAnnotations = 'commitPendingAnnotations',
  split = 'split',
  merge = 'merge',
  addPoint = 'addPoint',
  deleteLinkedView = 'deleteLinkedView',
  setOrder = 'setOrder',
  deleteWorkspace = 'deleteWorkspace',
  createGroup = 'createGroup',
  linkGroup = 'linkGroup',
  paste = 'paste',
  lock = 'lock',
  unlock = 'unlock',
  updateWorkspaceScale = 'updateWorkspaceScale',
  updateAnnotationVersion = 'updateAnnotationVersion',
}
