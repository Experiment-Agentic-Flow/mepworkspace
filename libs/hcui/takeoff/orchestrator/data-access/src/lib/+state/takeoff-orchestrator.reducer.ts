import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  takeoffErrorInformation: { descriptionNotUniqueError?: boolean; errorMessage?: string };
  unlinkInformation: { success: boolean };
  deleteInformation: { success: boolean; annotationGroupId?: string };
}

export interface TakeoffOrchestratorPartialState {
  readonly [TAKEOFFORCHESTRATOR_KEY]: TakeoffOrchestratorState;
}

export const initialState: TakeoffOrchestratorState = {
  takeoffResultInformation: undefined,
  takeoffErrorInformation: undefined,
  unlinkInformation: undefined,
  deleteInformation: undefined,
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
  on(TakeoffOrchestratorActions.unlinkAnnotationSuccess, (state, action) => ({
    ...state,
    unlinkInformation: action.unlinkInformation,
  })),
  on(TakeoffOrchestratorActions.unlinkAnnotationCompleted, (state, _) => ({
    ...state,
    unlinkInformation: undefined,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffSuccess, (state, action) => ({
    ...state,
    deleteInformation: action.deleteInformation,
  })),
  on(TakeoffOrchestratorActions.deleteTakeoffWithSagaCompleted, (state, _) => ({
    ...state,
    deleteInformation: undefined,
  }))
);
