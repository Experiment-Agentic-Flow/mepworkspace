import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  MANAGE_CONTRACTORS_FEATURE_KEY,
  ManageContractorsState,
  manageContractorsAdapter,
} from './manage-contractors.reducer';

// Lookup the 'ManageContractors' feature state managed by NgRx
export const getManageContractorsState = createFeatureSelector<ManageContractorsState>(MANAGE_CONTRACTORS_FEATURE_KEY);

const { selectAll, selectEntities } = manageContractorsAdapter.getSelectors();

export const getManageContractorsLoaded = createSelector(
  getManageContractorsState,
  (state: ManageContractorsState) => state.loaded
);

export const getManageContractorsError = createSelector(
  getManageContractorsState,
  (state: ManageContractorsState) => state.error
);

export const getAllManageContractors = createSelector(getManageContractorsState, (state: ManageContractorsState) =>
  selectAll(state)
);

export const getManageContractorsEntities = createSelector(getManageContractorsState, (state: ManageContractorsState) =>
  selectEntities(state)
);

export const getSelectedId = createSelector(
  getManageContractorsState,
  (state: ManageContractorsState) => state.selectedId
);

export const getSelected = createSelector(getManageContractorsEntities, getSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);


export const isAssignPopupVisible = createSelector(getManageContractorsState, (state) => state['assignPopupVisible']);
