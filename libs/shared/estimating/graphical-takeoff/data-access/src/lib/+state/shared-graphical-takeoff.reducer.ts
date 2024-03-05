import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export interface SharedGraphicalTakeoffState extends EntityState<SharedGraphicalTakeoffEntity> {
  isMigratingCompanyStylesInProgress: boolean;
  showRenameCurrentDrawingForm: boolean;
  showAddImageNoProjectPopup: boolean;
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
    showRenameCurrentDrawingForm: false,
    showAddImageNoProjectPopup: false,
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
  on(SharedGraphicalTakeoffActions.toggleRenameCurrentDrawingForm, (state, action) => {
    return { ...state, showRenameCurrentDrawingForm: action.showRenameCurrentDrawingForm };
  }),
  on(SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup, (state, action) => {
    return { ...state, showAddImageNoProjectPopup: action.showAddImageNoProjectPopup };
  })
);

export function sharedGraphicalTakeoffReducer(state: SharedGraphicalTakeoffState | undefined, action: Action) {
  return reducer(state, action);
}
