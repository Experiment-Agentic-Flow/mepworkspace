import { AnnotationGroup } from '../models/annotation-group.model';
import {
  AnnotationActionsUnion,
  cancelTakeoff,
  createAnnotationGroup,
  loadAnnotationsTemplateSuccess,
  resetCurrentTakeoff,
  saveAnnotationGroupSuccess,
  updateCurrentAnnotationGroup,
  loadDrawingAnnotationsSuccess,
  deleteAnnotationGroupByEstimateLineItemIdSuccess,
  deleteEstimateLineItemComplete
} from './annotations.actions';
import { Guid } from 'guid-typescript';
export const ANNOTATIONS_FEATURE_KEY = 'annotations';

export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  annotationsTemplateLoaded: boolean;
  annotationsTemplate: any;
  currentAnnotation: AnnotationGroup;
  estimateLineItemToDelete: string;
}

export const initialState: AnnotationsState = {
  annotationGroups: [],
  annotationsTemplate: null,
  annotationsTemplateLoaded: false,
  currentAnnotation: null,
  estimateLineItemToDelete: null
};

export interface AnnotationsPartialState {
  readonly [ANNOTATIONS_FEATURE_KEY]: AnnotationsState;
}

export function annotationsReducer(state: AnnotationsState = initialState, action: AnnotationActionsUnion): AnnotationsState {
  switch (action.type) {
    case createAnnotationGroup.type: {
      const newAnnotationGroup: AnnotationGroup = {
        id: action.payload.id || Guid.create().toString(),
        annotations:[],
        drawingId: action.payload.drawingId,
        estimateId: action.payload.estimateId,
        estimateLineItemId: action.payload.estimateLineItemId,
        measureType: action.payload.measureType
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
    case loadDrawingAnnotationsSuccess.type: {
      state = {
        ...state,
        annotationGroups: action.payload
      };
      break;
    }

    case cancelTakeoff.type:
    case resetCurrentTakeoff.type:{
      state = {...state, currentAnnotation: null};
      break;
    }

    case saveAnnotationGroupSuccess.type:{
      state = {...state, annotationGroups:[ ...state.annotationGroups, action.payload] , currentAnnotation: null };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdSuccess.type: {
      const listWithDeletedGroupRemoved = state.annotationGroups.filter(item => item.estimateLineItemId !== action.payload);
      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        estimateLineItemToDelete: action.payload        
      };
      break;
    }
    case deleteEstimateLineItemComplete.type:{
      state = {
        ...state,
        estimateLineItemToDelete: null        
      };
      break;
    }

  }
  return state;
}


