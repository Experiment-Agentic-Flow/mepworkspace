export class AnnotationFilterState {
  users: { [key: string]: boolean; } = {};
  showNonTakeoff: boolean = true;
  showUnlinked: boolean = true;
  showLinked: boolean = true;
}

export interface AnnotationFilterChangeEvent {
  category?: AnnotationFilterCategory;
  state: AnnotationFilterState;
}

export enum AnnotationFilterCategory {
  User = 'User',
  AnnotationType = 'AnnotationType'
}

export const UNKNOWN_USER: string = 'Unknown';