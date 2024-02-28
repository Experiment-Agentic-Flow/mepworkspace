import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';

export const SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY = 'sharedGraphicalTakeoff';

export interface SharedGraphicalTakeoffState extends EntityState<SharedGraphicalTakeoffEntity> {
  /** @deprecated generated code //TODO: replace or remove */
  selectedId?: string | number; // which SharedGraphicalTakeoff record has been selected
  /** @deprecated generated code //TODO: replace or remove */
  loaded: boolean; // has the SharedGraphicalTakeoff list been loaded
  /** @deprecated generated code //TODO: replace or remove */
  error?: string | null; // last known error (if any)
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
  // on(SharedGraphicalTakeoffActions.initSharedGraphicalTakeoff, (state) => ({ ...state, loaded: false, error: null })),
  on(SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess, (state, { sharedGraphicalTakeoff }) =>
    sharedGraphicalTakeoffAdapter.setAll(sharedGraphicalTakeoff, { ...state, loaded: true })
  ),
  // on(SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffFailure, (state, { error }) => ({ ...state, error })),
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
  on(SharedGraphicalTakeoffActions.toggleAddImageWithoutConnectPopup, (state, action) => {
    return { ...state, showAddImageNoProjectPopup: action.showAddImageNoProjectPopup };
  })
);

export function sharedGraphicalTakeoffReducer(state: SharedGraphicalTakeoffState | undefined, action: Action) {
  return reducer(state, action);
}
