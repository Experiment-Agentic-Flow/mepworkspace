import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { estimateLineItem: EstimateLineItem; annotationGroup: AnnotationGroup };
  takeoffErrorInformation: { descriptionNotUniqueError?: boolean; isAssembly: boolean; isAutomaticFitting: boolean };
}

export interface TakeoffOrchestratorPartialState {
  readonly [TAKEOFFORCHESTRATOR_KEY]: TakeoffOrchestratorState;
}

export const initialState: TakeoffOrchestratorState = {
  takeoffResultInformation: undefined,
  takeoffErrorInformation: undefined,
};

export const takeoffOrchestratorReducer = createReducer(
  initialState,
  on(TakeoffOrchestratorActions.TakeoffCreated, (state, action) => ({
    ...state,
    takeoffResultInformation: action.takeoffInformation,
  })),
  on(TakeoffOrchestratorActions.TakeoffError, (state, action) => ({
    ...state,
    takeoffErrorInformation: action.takeoffErrorInformation,
  }))
);
