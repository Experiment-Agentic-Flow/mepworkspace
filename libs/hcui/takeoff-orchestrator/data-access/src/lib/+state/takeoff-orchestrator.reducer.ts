import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { estimateLineItems: EstimateLineItem[]; annotationGroup: AnnotationGroup };
  takeoffErrorInformation: { descriptionNotUniqueError?: boolean, errorMessage?: string };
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
  on(TakeoffOrchestratorActions.takeoffCreated, (state, action) => ({
    ...state,
    takeoffResultInformation: action.takeoffInformation,
  })),
  on(TakeoffOrchestratorActions.takeoffError, (state, action) => ({
    ...state,
    takeoffErrorInformation: action.takeoffErrorInformation,
  }))
);
