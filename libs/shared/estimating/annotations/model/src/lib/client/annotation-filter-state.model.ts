export class AnnotationFilterState {
  usersChecked: Record<string, boolean> = {};
  layersChecked: Record<string, boolean> = {};
  isNonTakeoffChecked = true;
  isUnlinkedChecked = true;
  isLinkedChecked = true;
}

export enum AnnotationFilterCategory {
  User = 'User',
  AnnotationType = 'AnnotationType',
  Layer = 'Layer',
}

export const UNKNOWN_USER = 'Unknown';

export const DEFAULT_LAYER = 'default';
