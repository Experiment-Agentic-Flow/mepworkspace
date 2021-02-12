
import { on, createReducer, Action } from '@ngrx/store';
import { AnnotationGroup } from '../models/annotation-group.model';
import { AnnotationActionsUnion, loadAnnotationsTemplateSuccess } from './annotations.actions';

export const ANNOTATIONS_FEATURE_KEY = 'annotations';

export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  annotationsTemplate: any;
}

export const initialState: AnnotationsState = {
  annotationGroups: [],
  annotationsTemplate: null,
};

export interface AnnotationsPartialState {
  readonly [ANNOTATIONS_FEATURE_KEY]: AnnotationsState;
}

export function annotationsReducer(state: AnnotationsState = initialState, action: AnnotationActionsUnion): AnnotationsState {
  switch (action.type) {

    case loadAnnotationsTemplateSuccess.type: {
      state = {
        ...state,
        annotationsTemplate: action.payload
      };
      break;
    }
  }
  return state;
}


