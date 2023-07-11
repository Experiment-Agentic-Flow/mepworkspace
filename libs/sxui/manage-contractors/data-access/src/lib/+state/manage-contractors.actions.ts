import { createAction, props } from '@ngrx/store';
import { AssignPopupRequest, ContractorResponse, DistributorResponse, EditPopupRequest, RelationshipResponse, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const loadAllRelationships = createAction(
  '[ManageContractors/API] Get All Relationships',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadAllRelationshipsSuccess = createAction(
  '[ManageContractors/API] Get All Relationships Success',
  props<{ relationships: Paginated<RelationshipResponse> }>()
);

export const loadAllRelationshipsFailure = createAction('[ManageContractors/API] Get All Relationships Failure');

export const addContractor = createAction(
  '[ManageContractors/API] Get Contractor',
  props<{ uri: string}>()
);


export const addContractorSuccess = createAction(
  '[ManageContractors/API] Get Contractor Success',
  props<{ contractor: ContractorResponse }>()
);


export const addDistributor = createAction(
  '[ManageContractors/API] Get Distributor',
  props<{ uri: string}>()
);


export const addDistributorSuccess = createAction(
  '[ManageContractors/API] Get Distributor Success',
  props<{ distributor: DistributorResponse }>()
);

export const loadDistributorFailure = createAction('[ManageContractors/API] Get Distributor Failure');


export const openAssignPopUp = createAction(
  '[ManageContractors/API] Open Assign Point of Contact Popup',
  props<{ assignPopupRequest: AssignPopupRequest }>()
);

export const closeAssignPopUp = createAction(
  '[ManageContractors/API] Close Assign Point of Contact Popup',
  props<{ assignPopupRequest: AssignPopupRequest }>()
);

export const openUploadPopUp = createAction(
  '[ManageContractors/API] Open Upload Price File Popup',
  props<{ uploadPopupRequest: UploadPopupRequest }>()
);

export const closeUploadPopUp = createAction(
  '[ManageContractors/API] Close Upload Price File Popup',
  props<{ uploadPopupRequest: UploadPopupRequest }>()
);

export const openEditPopUp = createAction(
  '[ManageContractors/API] Open Edit Relationship Popup',
  props<{ editPopupRequest: EditPopupRequest }>()
);

export const closeEditPopUp = createAction(
  '[ManageContractors/API] Close Edit Relationship Popup',
  props<{ editPopupRequest: EditPopupRequest }>()
);
