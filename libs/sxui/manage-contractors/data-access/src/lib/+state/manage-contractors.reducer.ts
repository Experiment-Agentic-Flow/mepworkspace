import {
  BatchResponse,
  ContactResponseItem,
  Contractor,
  DistributorContactModel,
  DistributorResponse,
  DistributorUserModel,
  DistributorUserResponseModel,
  Relationship
} from '@hcworkspace/sxui/manage-contractors/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as ManageContractorsActions from './manage-contractors.actions';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const MANAGE_CONTRACTORS_FEATURE_KEY = 'manageContractors';

export interface ManageContractorsState {
  selectedId?: string | number; // which ManageContractors record has been selected
  loaded: boolean; // has the ManageContractors list been loaded
  error?: string | null; // last known error (if any)
  assignPopupVisible: boolean;
  relationships: Paginated<Relationship>;
  contractorDetails: BatchResponse<ContactResponseItem>;
  distributorBranches: Paginated<DistributorResponse>;
  priceColumns: Paginated<string>;
  assignPopupData: Contractor;
  editRelationshipData: Contractor;
  uploadPopupVisible: boolean;
  editPopupVisible: boolean;
  uploadPriceData: Contractor;
  distributorUsers: Paginated<DistributorUserModel>;
  distributorContacts: Paginated<DistributorContactModel>;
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
  contractorDetails: null,
  distributorBranches: null,
  priceColumns: null,
  uploadPopupVisible: false,
  editPopupVisible: false,
  editRelationshipData: null,
  uploadPriceData: null,
  distributorUsers: null,
  distributorContacts: null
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
      editRelationshipData: action.editPopupRequest.data
    };
  }),

  on(ManageContractorsActions.closeEditPopUp, (state, action) => {
    return {
      ...state,
      editPopupVisible: action.editPopupRequest.flag
    };
  }),

  on(ManageContractorsActions.loadAllRelationships, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadAllRelationshipsSuccess, (state, action) => ({
    ...state,
    relationships: action.relationships
  })),

  on(ManageContractorsActions.loadDistributorBranches, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadDistributorBranchesSuccess, (state, action) => ({
    ...state,
    distributorBranches: action.distributorBranches
  })),

  on(ManageContractorsActions.loadPriceColumns, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadPriceColumnsSuccess, (state, action) => ({
    ...state,
    priceColumns: action.priceColumns
  })),
  on(ManageContractorsActions.loadContractorDetails, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadContractorDetailsSuccess, (state, action) => ({
    ...state,
    contractorDetails: action.contractorDetails
  })),

  on(ManageContractorsActions.loadDistributorUsers, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadDistributorUsersSuccess, (state, action) => ({
    ...state,
    distributorUsers: {
      ...action.distributorUsers,
      items: action.distributorUsers?.items.map((contact: DistributorUserResponseModel) =>
        ({
          ...contact,
          userName: contact.name,
          imageSrc: '/assets/images/profile.svg',
          attachmentFlag: false,
          notificationFlag: false
        }))
    }
  })),

  on(ManageContractorsActions.loadDistributorContacts, (state) => ({ ...state, undefined })),
  on(ManageContractorsActions.loadDistributorContactsSuccess, (state, action) => ({
    ...state,
    distributorContacts: action.distributorContacts
  })),

  on(ManageContractorsActions.resetDistributorContactsData, (state) => ({
    ...state,
    distributorUsers: null,
    distributorContacts: null
  })),

  on(ManageContractorsActions.clearEditRelationshipPriceColumnData, (state) => ({
    ...state,
    priceColumns: null
  })),

  on(ManageContractorsActions.resetContractorsGridData, (state) => ({
    ...state,
    contractorDetails: null,
    distributorBranches: null,
    relationships: null
  }))
);


export function manageContractorsReducer(state: ManageContractorsState | undefined, action: Action) {
  return reducer(state, action);
}
