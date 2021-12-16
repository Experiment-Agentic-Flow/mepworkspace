import { Annotation, AnnotationGroup, CrudOperation } from '@hcworkspace/shared/annotations/model';
import {
  AnnotationActionsUnion,
  cancelTakeoff,
  createAnnotationGroup,
  loadAnnotationsTemplateSuccess,
  resetCurrentTakeoff,
  saveAnnotationGroupSuccess,
  updateCurrentAnnotationGroup,
  loadDrawingAnnotationsSuccess,
  deleteAnnotationGroupByEstimateLineItemId,
  deleteAnnotationGroupByEstimateLineItemIdError,
  deleteAnnotationGroupByEstimateLineItemIdSuccess,
  updateAnnotationGroupSuccess,
  saveNonTakeoffAnnotationsSuccess,
  saveAnnotationGroupsSuccess,
  annotationsError,
  updateAnnotationGroup,
  deleteAnnotationGroupById,
  deleteAnnotationGroupByIdError,
  deleteAnnotationGroupByIdSuccess,
  toggleCanvasRefresh,
  setActiveCanvasCommand,
  clearActiveCanvasCommand, loadAnnotationsTemplate, updateAnnotationScaleSuccess, updateAnnotationScaleFailure, updateAnnotationScale, clearSelectedAnnotation, setSelectedAnnotation,  setSelectedAnnotationId, clearSelectedAnnotationId, setSelectedCountAnnotations, clearSelectedCountAnnotations
} from './annotations.actions';
import { Guid } from 'guid-typescript';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';

export const ANNOTATIONS_FEATURE_KEY = 'annotations';
export interface AnnotationsState {
  annotationGroups: AnnotationGroup[];
  annotationsTemplateLoaded: boolean;
  annotationsTemplate: any;
  currentAnnotation: AnnotationGroup;
  isAnnotationGroupUpdated: boolean;
  isAnnotationGroupDeleted: boolean;
  isAnnotationGroupError: boolean;
  isCanvasRefreshEnabled: boolean;
  activeCommand?: CanvasCommand;
  isAnnotationScaleUpdated: boolean;
  selectedAnnotationGroupId: string;
  selectedAnnotationId: string;
  SelectedCountAnnotations: Annotation[];
}

export const initialState: AnnotationsState = {
  annotationGroups: [],
  annotationsTemplate: null,
  annotationsTemplateLoaded: false,
  currentAnnotation: null,
  isAnnotationGroupUpdated: false,
  isAnnotationGroupDeleted: false,
  isAnnotationGroupError: false,
  isCanvasRefreshEnabled: true,
  activeCommand: null,
  isAnnotationScaleUpdated: false,
  selectedAnnotationGroupId: null,
  selectedAnnotationId: null,
  SelectedCountAnnotations: []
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
        measureType: action.payload.measureType,
      }
      state = {...state, currentAnnotation: newAnnotationGroup };
      break;
    }
    case updateCurrentAnnotationGroup.type: {
      state = { ...state, currentAnnotation: { ...state.currentAnnotation, ...action.payload } };
      break;
    }

    case loadAnnotationsTemplate.type: {
      state = initialState;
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
      state = {...state, annotationGroups:[ ...state.annotationGroups, action.payload] , currentAnnotation: null, isCanvasRefreshEnabled: false };
      break;
    }

    case saveNonTakeoffAnnotationsSuccess.type:{
      const newState = {...state};
      const oldIndex = newState.annotationGroups.findIndex(a => a.id === action.payload.id);
      if ( oldIndex > -1 ) {
        newState.annotationGroups.splice(oldIndex, 1);
      }
      state = {...newState, annotationGroups:[ ...newState.annotationGroups, action.payload], isCanvasRefreshEnabled: false };
      break;
    }
    case saveAnnotationGroupsSuccess.type:{  
      //Get a list of the annotation groups contained in the payload
      const annotationGroupsInPayload = action.payload.map(x => x.annotationGroup);

      //Get all the annotation groups contained in the payload but remove the deleted ones
      const annotationGroupsInPayloadWithoutDeletedOnes: AnnotationGroup[] = action.payload.filter(x => x.crudOperation !== CrudOperation.delete).map(x => x.annotationGroup);
      
      //Get all the groups in state, but remove the ones included in the payload
      const groupsInStateWithoutUpdatedOnes = state.annotationGroups.filter((item) =>  annotationGroupsInPayload.findIndex((group) => group.id === item.id) === -1);
      state = {
        ...state, 
        annotationGroups:[ ...groupsInStateWithoutUpdatedOnes, ...annotationGroupsInPayloadWithoutDeletedOnes], 
        isCanvasRefreshEnabled: false 
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemId.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByEstimateLineItemIdSuccess.type: {
      const listWithDeletedGroupRemoved = state.annotationGroups.filter(item => item.estimateLineItemId !== action.payload);
      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        isCanvasRefreshEnabled: false,
        isAnnotationGroupDeleted: true
      };
      break;
    }
    case deleteAnnotationGroupByIdError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupById.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupDeleted: false,
      };
      break;
    }
    case deleteAnnotationGroupByIdSuccess.type: {
      const listWithDeletedGroupRemoved = state.annotationGroups.filter(item => item.id !== action.payload);
      state = {
        ...state,
        annotationGroups: [...listWithDeletedGroupRemoved],
        isAnnotationGroupDeleted: true,
        isCanvasRefreshEnabled: false,
        selectedAnnotationGroupId: null
      };
      break;
    }
    case updateAnnotationGroupSuccess.type: {
      const groupIndex = state.annotationGroups.findIndex(x => x.id === action.payload.id);
      const updatedList = [...state.annotationGroups];
      updatedList[groupIndex] = action.payload;

      state = {
        ...state,
        annotationGroups: updatedList,
        isAnnotationGroupUpdated: true,
        isCanvasRefreshEnabled: false
      };
      break;
    }
    case updateAnnotationGroup.type: {
      state = {
        ...state,
        isAnnotationGroupError: false,
        isAnnotationGroupUpdated: false
      };
      break;
    }
    case annotationsError.type: {
      state = {
        ...state,
        isAnnotationGroupError: true
      };
      break;
    }
    case toggleCanvasRefresh.type: {
      state = { ...state, isCanvasRefreshEnabled: action.payload };
      break;
    }
    case setActiveCanvasCommand.type: {
      state = {
        ...state,
        activeCommand: action.payload
      };
      break;
    }
    case clearActiveCanvasCommand.type: {
      state = {
        ...state,
        activeCommand: null
      };
      break;
    }
    case updateAnnotationScale.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: false
      };
      break;
    }
    case updateAnnotationScaleSuccess.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: true
      };
      break;
    }
    case updateAnnotationScaleFailure.type: {
      state = {
        ...state,
        isAnnotationScaleUpdated: false
      };
      break;
    }
    case setSelectedAnnotation.type: {
      state = {
        ...state,
        selectedAnnotationGroupId: action.annotationGroupId
      };
      break;
    }
    case clearSelectedAnnotation.type: {
      state = {
        ...state,
        selectedAnnotationGroupId: null
      };
      break;
    }
    case setSelectedAnnotationId.type: {
      state = {
        ...state,
        selectedAnnotationId: action.annotationId
      };
      break;
    }
    case clearSelectedAnnotationId.type: {
      state = {
        ...state,
        selectedAnnotationId: null
      };
      break;
    }
    case setSelectedCountAnnotations.type: {
      state = {
        ...state,
        SelectedCountAnnotations: action.annotations
      };
      break;
    }
    case clearSelectedCountAnnotations.type: {
      state = {
        ...state,
        SelectedCountAnnotations: null
      };
      break;
    }
  }
  return state;
}
