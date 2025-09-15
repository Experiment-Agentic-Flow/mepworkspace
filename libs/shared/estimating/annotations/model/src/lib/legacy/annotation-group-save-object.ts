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
  includeLength = 'includeLength',
  excludeLength = 'excludeLength',
  deleteAnnotations = 'deleteAnnotations',
  modifyAnnotations = 'modifyAnnotations',
  split = 'split',
  merge = 'merge',
  addPoint = 'addPoint',
  updateLinkedView = 'updateLinkedView',
  deleteLinkedView = 'deleteLinkedView',
  setOrder = 'setOrder',
  deleteWorkspace = 'deleteWorkspace',
  createGroup = 'createGroup',
  linkGroup = 'linkGroup',
  paste = 'paste',
  lock = 'lock',
  unlock = 'unlock',
  updateWorkspaceScale = 'updateWorkspaceScale',
  updateProperties = 'updateProperties',
  updateLayer = 'updateLayer',
  updateNoteText = 'updateNoteText',
  updateAnnotationVersion = 'updateAnnotationVersion',
  updateAdderElevationValue = 'updateAdderElevationValue',
  updateLabel = 'updateLabel',
}
