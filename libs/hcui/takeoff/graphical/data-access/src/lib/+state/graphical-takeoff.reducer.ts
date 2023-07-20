import { createReducer, on, Action } from '@ngrx/store';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

export const GRAPHICAL_TAKEOFF_FEATURE_KEY = 'graphicalTakeoff';

export interface GraphicalTakeoffState {
  saveAnnotationsSuccess: boolean;
  saveAnnotationsFailure: boolean;
  updateScaleSuccess: boolean;
}

export interface GraphicalTakeoffPartialState {
  readonly [GRAPHICAL_TAKEOFF_FEATURE_KEY]: GraphicalTakeoffState;
}

export const initialState: GraphicalTakeoffState = {
  // set initial required properties
  saveAnnotationsSuccess: false,
  saveAnnotationsFailure: false,
  updateScaleSuccess: false,
};

const graphicalTakeoffReducer = createReducer(
  initialState,
  on(GraphicalTakeoffActions.saveAnnotations, GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation, (state) => ({
    ...state,
    saveAnnotationsSuccess: false,
    saveAnnotationsFailure: false,
  })),
  on(GraphicalTakeoffActions.saveAnnotationsSuccess, GraphicalTakeoffActions.saveTakeoffBySagaCompleted, (state) => ({
    ...state,
    saveAnnotationsSuccess: true,
  })),
  on(GraphicalTakeoffActions.saveAnnotationsFailure, (state) => ({
    ...state,
    saveAnnotationsFailure: true,
  })),
  on(GraphicalTakeoffActions.updateScaleSuccess, (state) => ({
    ...state,
    updateScaleSuccess: true,
  })),
  on(GraphicalTakeoffActions.auditTrailRefreshed, (state) => ({
    ...state,
    updateScaleSuccess: false,
  }))
);

export function reducer(state: GraphicalTakeoffState | undefined, action: Action) {
  return graphicalTakeoffReducer(state, action);
}
