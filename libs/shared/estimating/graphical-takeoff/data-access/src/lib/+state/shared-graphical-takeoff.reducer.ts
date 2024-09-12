import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export interface SharedGraphicalTakeoffState extends EntityState<SharedGraphicalTakeoffEntity> {
  isMigratingCompanyStylesInProgress: boolean;
  showAddImageNoProjectPopup: boolean;
  canvasMode: MODES;
}

export interface SharedGraphicalTakeoffPartialState {
  readonly [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: SharedGraphicalTakeoffState;
}

export const sharedGraphicalTakeoffAdapter: EntityAdapter<SharedGraphicalTakeoffEntity> =
  createEntityAdapter<SharedGraphicalTakeoffEntity>();

export const initialSharedGraphicalTakeoffState: SharedGraphicalTakeoffState =
  sharedGraphicalTakeoffAdapter.getInitialState({
    // set initial required properties
    loaded: false,
    isMigratingCompanyStylesInProgress: false,
    showAddImageNoProjectPopup: false,
    canvasMode: MODES.select,
  });

const reducer = createReducer(
  initialSharedGraphicalTakeoffState,
  on(SharedGraphicalTakeoffActions.migrateCompanyStyles, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: true };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.migrateCompanyStylesFailure, (state) => {
    return { ...state, isMigratingCompanyStylesInProgress: false };
  }),
  on(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup, (state, action) => {
    return { ...state, showAddImageNoProjectPopup: action.showAddImageNoProjectPopup };
  }),
  on(SharedGraphicalTakeoffActions.changeCanvasMode, (state, action) => {
    return { ...state, canvasMode: action.mode };
  })
);

export function sharedGraphicalTakeoffReducer(state: SharedGraphicalTakeoffState | undefined, action: Action) {
  return reducer(state, action);
}
