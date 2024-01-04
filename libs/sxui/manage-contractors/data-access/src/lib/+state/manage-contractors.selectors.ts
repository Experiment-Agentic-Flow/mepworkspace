import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MANAGE_CONTRACTORS_FEATURE_KEY, ManageContractorsState } from './manage-contractors.reducer';

// Lookup the 'ManageContractors' feature state managed by NgRx
export const getManageContractorsState = createFeatureSelector<ManageContractorsState>(MANAGE_CONTRACTORS_FEATURE_KEY);

export const isAssignPopupVisible = createSelector(getManageContractorsState, (state) => state.assignPopupVisible);

export const getAssignPopupData = createSelector(getManageContractorsState, (state) => state.assignPopupData);

export const getRelationshipData = createSelector(getManageContractorsState, (state) => state.editRelationshipData);

export const isUploadPopupVisible = createSelector(getManageContractorsState, (state) => state.uploadPopupVisible);

export const isEditPopupVisible = createSelector(getManageContractorsState, (state) => state.editPopupVisible);

export const getUploadPriceData = createSelector(getManageContractorsState, (state) => state.uploadPriceData);

export const getAllRelationships = createSelector(getManageContractorsState, (state) => state.relationships);

export const getDistributorBranches = createSelector(getManageContractorsState, (state) => state.distributorBranches);

export const getContractorDetails = createSelector(getManageContractorsState, (state) => state.contractorDetails);
export const getPriceColumns = createSelector(getManageContractorsState, (state) => state.priceColumns);

export const getPriceColumns = createSelector(getManageContractorsState, (state) => state.priceColumns);

export const getDistributorUsers = createSelector(getManageContractorsState, (state) => state.distributorUsers);

export const getDistributorContacts = createSelector(getManageContractorsState, (state) => state.distributorContacts);
