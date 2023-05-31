import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  unlinkInformation: { success: boolean };
  linkInformation: { success: boolean };
  isLinkedFailed: boolean;
  deleteTakeoffInformation: { success: boolean; annotationGroupId?: string };
}

export interface TakeoffOrchestratorPartialState {
  readonly [TAKEOFFORCHESTRATOR_KEY]: TakeoffOrchestratorState;
}

export const initialState: TakeoffOrchestratorState = {
  takeoffResultInformation: undefined,
  takeoffErrorInformation: undefined,
  unlinkInformation: undefined,
  linkInformation: undefined,
  deleteTakeoffInformation: undefined,
  isLinkedFailed: undefined,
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
  })),
  on(TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted, (state, _) => ({
    ...state,
    unlinkInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess, (state, action) => ({
    ...state,
    linkInformation: action.linkInformation,
    isLinkedFailed: false
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationFailed, (state, _) => ({
    ...state,
    isLinkedFailed: true,
  })),
  on(TakeoffOrchestratorActions.linkLineItemAnnotationCompleted, (state, _) => ({
    ...state,
    linkInformation: undefined,
    isLinkedFailed: undefined,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffSuccess, (state, action) => ({
    ...state,
    deleteTakeoffInformation: action.deleteInformation,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffCompleted, (state, _) => ({
    ...state,
    deleteTakeoffInformation: undefined,
  }))
);
