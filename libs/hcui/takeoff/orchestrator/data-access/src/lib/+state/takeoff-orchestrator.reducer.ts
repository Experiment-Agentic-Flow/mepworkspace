import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { estimateLineItems: EstimateLineItem[]; annotationGroups: AnnotationGroup[] };
  takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  unlinkInformation: { success: boolean };
  unlinkErrorInformation: { errorMessage?: string };
  linkInformation: { success: boolean; estimateLineItemId: string; annotationGroupId: string; itemDescription: string };
  linkErrorInformation: { errorMessage?: string };
  deleteTakeoffInformation: { success: boolean; annotationGroupId?: string; annotationGroupIdList?: string[] };
  deleteErrorInformation: { errorMessage?: string };
  updateScaleInformation: { success: boolean; drawingId?: string };
}

export interface TakeoffOrchestratorPartialState {
  readonly [TAKEOFFORCHESTRATOR_KEY]: TakeoffOrchestratorState;
}

export const initialState: TakeoffOrchestratorState = {
  takeoffResultInformation: undefined,
  takeoffErrorInformation: undefined,
  unlinkInformation: undefined,
  unlinkErrorInformation: undefined,
  linkInformation: undefined,
  linkErrorInformation: undefined,
  deleteTakeoffInformation: undefined,
  deleteErrorInformation: undefined,
  updateScaleInformation: undefined,
};

export const takeoffOrchestratorReducer = createReducer(
  initialState,
  on(TakeoffOrchestratorActions.takeoffCreated, (state, action) => ({
    ...state,
    takeoffResultInformation: action.takeoffInformation,
  })),
  on(TakeoffOrchestratorActions.takeoffError, (state, action) => ({
    ...state,
    takeoffErrorInformation: action.takeoffErrorInformation,
  })),
  on(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess, (state, action) => ({
    ...state,
    unlinkInformation: action.unlinkInformation,
    unlinkErrorInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted, (state, _) => ({
    ...state,
    unlinkInformation: undefined,
    unlinkErrorInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.unlinkAnnotationFailed, (state, action) => ({
    ...state,
    unlinkErrorInformation: action.unlinkErrorInformation,
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess, (state, action) => ({
    ...state,
    linkInformation: action.linkInformation,
    linkErrorInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationFailed, (state, action) => ({
    ...state,
    linkErrorInformation: action.linkErrorInformation,
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationCompleted, (state, _) => ({
    ...state,
    linkInformation: undefined,
    linkErrorInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffSuccess, (state, action) => ({
    ...state,
    deleteTakeoffInformation: action.deleteInformation,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffFailed, (state, action) => ({
    ...state,
    deleteErrorInformation: action.deleteErrorInformation,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffCompleted, (state, _) => ({
    ...state,
    deleteTakeoffInformation: undefined,
    deleteErrorInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.updateScaleSuccess, (state, action) => ({
    ...state,
    updateScaleInformation: { success: true, drawingId: action.drawingId },
  })),
  on(TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess, (state, action) => ({
    ...state,
    updateScaleInformation: { success: true, drawingId: action.updateInformation.drawingId },
  })),
  on(TakeoffOrchestratorActions.updateScaleCompleted, (state) => ({
    ...state,
    updateScaleInformation: undefined,
  }))
);
