
import { on, createReducer, Action } from '@ngrx/store';
import { AnnotationGroup } from '../models/annotation-group.model';
import {
  AnnotationActionsUnion, cancelTakeoff,
  createAnnotationGroup,
  loadAnnotationsTemplateSuccess,
  updateCurrentAnnotationGroup
} from './annotations.actions';
import { Guid } from 'guid-typescript';
export const ANNOTATIONS_FEATURE_KEY = 'annotations';

export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  annotationsTemplateLoaded: boolean;
  isBusy: boolean; // used for busy spinner
  annotationsTemplate: any;
  currentAnnotation: AnnotationGroup
}

export const initialState: AnnotationsState = {
  annotationGroups: [],

  annotationsTemplate: null,
  isBusy: false,
  annotationsTemplateLoaded: false,
  currentAnnotation: null
};

export interface AnnotationsPartialState {
  readonly [ANNOTATIONS_FEATURE_KEY]: AnnotationsState;
}

export function annotationsReducer(state: AnnotationsState = initialState, action: AnnotationActionsUnion): AnnotationsState {
  switch (action.type) {

    // case loadAnnotationsSuccess.type: {
    //   //Not sure how to make this a pure function
    //   let mergedAnnotations = [];
    // action.payload.forEach(annotationGroup => {
    //   annotationGroup.annotations.forEach(annotation => {
    //     //will create a new object overwriting properties in annotationTemplate with the ones in annotation
    //     mergedAnnotations.push({ ...state.annotationsTemplate, ...annotation });
    //   });
    // });

    //   state = {
    //     ...state,
    //     annotationGroups: [...mergedAnnotations]
    //   };
    //   break;
    // }

    case createAnnotationGroup.type: {
      const newAnnotationGroup: AnnotationGroup = {
        id: Guid.create().toString(),
        annotations:[],
        drawingId: action.payload.drawingId,
        estimateId: action.payload.estimateId,
        estimateLineItemId: null
      }
      state = {...state, currentAnnotation: newAnnotationGroup };
      break;
    }
    case updateCurrentAnnotationGroup.type: {
      state = {...state, currentAnnotation:{...state.currentAnnotation, annotations: action.payload } }
      break;
    }
    case loadAnnotationsTemplateSuccess.type: {
      state = {
        ...state,
        annotationsTemplate: action.payload,
        annotationsTemplateLoaded: true
      };
      break;
    }
    case cancelTakeoff.type: {
      state = {...state, currentAnnotation: null};
      break;
    }
  }
  return state;
}


