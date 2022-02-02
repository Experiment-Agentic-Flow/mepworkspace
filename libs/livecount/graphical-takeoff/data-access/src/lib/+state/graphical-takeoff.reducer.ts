import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffEntity } from './graphical-takeoff.models';

export const GRAPHICAL_TAKEOFF_FEATURE_KEY = 'graphicalTakeoff';

export interface State extends EntityState<GraphicalTakeoffEntity> {
}

export interface GraphicalTakeoffPartialState {
  readonly [GRAPHICAL_TAKEOFF_FEATURE_KEY]: State;
}

export const graphicalTakeoffAdapter: EntityAdapter<GraphicalTakeoffEntity> =
  createEntityAdapter<GraphicalTakeoffEntity>();

export const initialState: State = graphicalTakeoffAdapter.getInitialState({
});

const graphicalTakeoffReducer = createReducer(
  initialState,
);

// export function reducer(state: State | undefined, action: Action) {
//   return graphicalTakeoffReducer(state, action);
// }
