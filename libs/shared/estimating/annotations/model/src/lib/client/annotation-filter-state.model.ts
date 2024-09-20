export class AnnotationFilterState {
  users: Record<string, { checked: boolean; isVisible: boolean }> = {};
  layers: Record<string, { checked: boolean; isVisible: boolean }> = {};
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
