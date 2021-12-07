export class AnnotationFilterState {
  users: { [key: string]: boolean; } = {};
  layers: { [key: string]: boolean; } = {};
  showNonTakeoff = true;
  showUnlinked = true;
  showLinked = true;
}

export interface AnnotationFilterChangeEvent {
  category?: AnnotationFilterCategory;
  state: AnnotationFilterState;
}

export enum AnnotationFilterCategory {
  User = 'User',
  AnnotationType = 'AnnotationType',
  Layer = 'Layer'
}

export const UNKNOWN_USER = 'Unknown';

export const DEFAULT_LAYER = 'default';
