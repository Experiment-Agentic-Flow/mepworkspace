import { Contractor, ContractorResponse, DistributorResponse, Relationship, RelationshipResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { createReducer, on, Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const MANAGE_CONTRACTORS_FEATURE_KEY = 'manageContractors';

export interface ManageContractorsState {
  selectedId?: string | number; // which ManageContractors record has been selected
  loaded: boolean; // has the ManageContractors list been loaded
  error?: string | null; // last known error (if any)
  assignPopupVisible: boolean;
  relationships: Paginated<RelationshipResponse>;
  distributors: DistributorResponse[];
  contractors: ContractorResponse[];
  assignPopupData: Contractor;
  editRelationShipData: Contractor;
  uploadPopupVisible: boolean;
  editPopupVisible: boolean;
  uploadPriceData: Contractor;
}

export interface ManageContractorsPartialState {
  readonly [MANAGE_CONTRACTORS_FEATURE_KEY]: ManageContractorsState;
}

export const initialManageContractorsState: ManageContractorsState = {
  // set initial required properties
  loaded: false,
  assignPopupVisible: false,
  assignPopupData: null,
  relationships: null,
  distributors: [],
  contractors: [],
  uploadPopupVisible: false,
  editPopupVisible: false,
  editRelationShipData: null,
  uploadPriceData: null
};

const reducer = createReducer(
  initialManageContractorsState,
  on(ManageContractorsActions.openAssignPopUp, (state, action) => {
    return {
      ...state,
      assignPopupVisible: action.assignPopupRequest.flag,
      assignPopupData: action.assignPopupRequest.data
    };
  }),

  on(ManageContractorsActions.closeAssignPopUp, (state, action) => {
    return {
      ...state,
      assignPopupVisible: action.assignPopupRequest.flag
    };
  }),

  on(ManageContractorsActions.openUploadPopUp, (state, action) => {
    return {
      ...state,
      uploadPopupVisible: action.uploadPopupRequest.flag,
      uploadPriceData: action.uploadPopupRequest.data
    };
  }),

  on(ManageContractorsActions.closeUploadPopUp, (state, action) => {
    return {
      ...state,
      uploadPopupVisible: action.uploadPopupRequest.flag
    };
  }),

  on(ManageContractorsActions.openEditPopUp, (state, action) => {
    return {
      ...state,
      editPopupVisible: action.editPopupRequest.flag,
      editRelationShipData:action.editPopupRequest.data
    };
  }),

  on(ManageContractorsActions.closeEditPopUp, (state, action) => {
    return {
      ...state,
      editPopupVisible: action.editPopupRequest.flag
    };
  }),

  on(ManageContractorsActions.loadAllRelationships, (state) => ({ ...state, relationships: undefined})),
  on(ManageContractorsActions.loadAllRelationshipsSuccess, (state, action) => ({
    ...state,
    relationships: action.relationships,
  })),

  on(ManageContractorsActions.addDistributor, (state) => ({ ...state, distributors: []})),
  on(ManageContractorsActions.addDistributorSuccess, (state, action) => ({
    ...state,
    distributors: [...state.distributors, action.distributor],
  })),

  on(ManageContractorsActions.addContractor, (state) => ({ ...state, contractors: []})),
  on(ManageContractorsActions.addContractorSuccess, (state, action) => ({
    ...state,
    contractors: [...state.contractors, action.contractor],
  }))
);


export function manageContractorsReducer(state: ManageContractorsState | undefined, action: Action) {
  return reducer(state, action);
}
