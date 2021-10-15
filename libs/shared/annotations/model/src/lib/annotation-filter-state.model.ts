export interface AnnotationFilterState {
  users: { [key: string]: boolean; };
  showNonTakeoff: boolean;
  showUnlinked: boolean;
  showLinked: boolean;
}

export interface AnnotationFilterChangeEvent {
  category: AnnotationFilterCategory;
  state: AnnotationFilterState;
}

export enum AnnotationFilterCategory {
  User = 'User',
  AnnotationType = 'AnnotationType'
}

export const UNKNOWN_ANNOTATION_USER: string = 'Unknown';