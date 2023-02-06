import { ContractorList } from '@hcworkspace/sxui/manage-contractors/model';
import { createReducer, on, Action } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';

export const MANAGE_CONTRACTORS_FEATURE_KEY = 'manageContractors';

export interface ManageContractorsState {
  selectedId?: string | number; // which ManageContractors record has been selected
  loaded: boolean; // has the ManageContractors list been loaded
  error?: string | null; // last known error (if any)
  assignPopupVisible: boolean;
  assignPopupData: ContractorList
  uploadPopupVisible: boolean;
  editPopupVisible: boolean;
}

export interface ManageContractorsPartialState {
  readonly [MANAGE_CONTRACTORS_FEATURE_KEY]: ManageContractorsState;
}

export const initialManageContractorsState: ManageContractorsState = {
  // set initial required properties
  loaded: false,
  assignPopupVisible: false,
  assignPopupData: null,
  uploadPopupVisible: false,
  editPopupVisible: false
};

const reducer = createReducer(
  initialManageContractorsState,
  on(ManageContractorsActions.openAssignPopUp, (state, action) => {
    return {
      ...state,
      assignPopupVisible: action.assignPopupRequest.flag,
      assignPopupData: action.assignPopupRequest.data,
      uploadPopupVisible: false,
      editPopupVisible: false
    };
  }),

  on(ManageContractorsActions.openUploadPopUp, (state, action) => {
    return {
      ...state,
      uploadPopupVisible: action.uploadPopupRequest.flag,
      assignPopupVisible: false,
      editPopupVisible: false
    };
  }),


  on(ManageContractorsActions.openEditPopUp, (state, action) => {
    return {
      ...state,
      editPopupVisible: action.editPopupRequest.flag,
      assignPopupVisible: false,
      uploadPopupVisible: false,
    };
  }),
);

export function manageContractorsReducer(state: ManageContractorsState | undefined, action: Action) {
  return reducer(state, action);
}
