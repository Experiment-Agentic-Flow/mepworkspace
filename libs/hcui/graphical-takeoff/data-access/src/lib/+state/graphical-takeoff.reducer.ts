import { createReducer, on, Action } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { TakeoffDataModel } from '@hcworkspace/data-models/estimate-models';

export const GRAPHICAL_TAKEOFF_FEATURE_KEY = 'graphicalTakeoff';

export interface GraphicalTakeoffState {
  saveAnnotationsSuccess: boolean;
  saveAnnotationsFailure: boolean;
}

export interface GraphicalTakeoffPartialState {
  readonly [GRAPHICAL_TAKEOFF_FEATURE_KEY]: GraphicalTakeoffState;
}

export const initialState: GraphicalTakeoffState = {
  // set initial required properties
  saveAnnotationsSuccess: false,
  saveAnnotationsFailure: false
};

const graphicalTakeoffReducer = createReducer(
  initialState,
  on(GraphicalTakeoffActions.saveAnnotations, (state) => ({ 
    ...state, 
    saveAnnotationsSuccess: false,
    saveAnnotationsFailure: false 
  })),
  on(GraphicalTakeoffActions.saveAnnotationsSuccess, (state) => ({ 
    ...state, 
    saveAnnotationsSuccess: true 
  })),
  on(GraphicalTakeoffActions.saveAnnotationsFailure, (state) => ({ 
    ...state, 
    saveAnnotationsFailure: true 
  }))
);

export function reducer(state: GraphicalTakeoffState | undefined, action: Action) {
  return graphicalTakeoffReducer(state, action);
}
