import { AnnotationBaseFilter } from './annotation-base-filter.model';

export class AnnotationFilterState {
  users: AnnotationBaseFilter[] = [];
  layers: AnnotationBaseFilter[] = [];
  annotationTypes: AnnotationBaseFilter[] = [];
}

export enum AnnotationFilterCategory {
  User = 'User',
  AnnotationType = 'AnnotationType',
  Layer = 'Layer',
}

export const UNKNOWN_USER = 'Unknown';

export const DEFAULT_LAYER = 'default';
