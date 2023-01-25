import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsEntity } from './manage-contractors.models';

export const MANAGE_CONTRACTORS_FEATURE_KEY = 'manageContractors';

export interface ManageContractorsState extends EntityState<ManageContractorsEntity> {
  selectedId?: string | number; // which ManageContractors record has been selected
  loaded: boolean; // has the ManageContractors list been loaded
  error?: string | null; // last known error (if any)
  assignPopupVisible: boolean;
}

export interface ManageContractorsPartialState {
  readonly [MANAGE_CONTRACTORS_FEATURE_KEY]: ManageContractorsState;
}

export const manageContractorsAdapter: EntityAdapter<ManageContractorsEntity> =
  createEntityAdapter<ManageContractorsEntity>();

export const initialManageContractorsState: ManageContractorsState = manageContractorsAdapter.getInitialState({
  // set initial required properties
  loaded: false,
  assignPopupVisible: false
});

const reducer = createReducer(
  initialManageContractorsState,
  on(ManageContractorsActions.initManageContractors, (state) => ({ ...state, loaded: false, error: null })),
  on(ManageContractorsActions.loadManageContractorsSuccess, (state, { manageContractors }) =>
    manageContractorsAdapter.setAll(manageContractors, { ...state, loaded: true })
  ),
  on(ManageContractorsActions.loadManageContractorsFailure, (state, { error }) => ({ ...state, error })),
  on(ManageContractorsActions.openAssignPopUp, (state, action) => {
    return {
      ...state,
      assignPopupVisible: action.assignPopupRequest.flag,
    };
  }),
);

export function manageContractorsReducer(state: ManageContractorsState | undefined, action: Action) {
  return reducer(state, action);
}
