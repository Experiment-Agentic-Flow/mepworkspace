import { createReducer, on } from '@ngrx/store';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';

export const TAKEOFFORCHESTRATOR_KEY = 'takeoffOrchestrator';

export interface TakeoffOrchestratorState {
  takeoffResultInformation: { lineItemDescription: string; isAutomaticFitting: boolean; numberOfAnnotation: number };
  takeoffSubmitInformation: { lineItemDescription: string; isAutomaticFitting: boolean; numberOfAnnotation: number };
  hub: { hubName: string; url: string };
}

export interface TakeoffOrchestratorPartialState {
  readonly [TAKEOFFORCHESTRATOR_KEY]: TakeoffOrchestratorState;
}

export const initialState: TakeoffOrchestratorState = {
  takeoffResultInformation: undefined,
  takeoffSubmitInformation: undefined,
  hub: undefined,
};

export const takeoffOrchestratorReducer = createReducer(
  initialState,
  on(createSignalRHub, (state, action) => ({
    ...state,
    hub: { hubName: action.hubName, url: action.url },
  }))
);
