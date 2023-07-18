import { createAction, props } from '@ngrx/store';
import { AssignPopupRequest, BatchResponse, ContactResponse, ContactResponseItem, ContractorResponse, DistributorResponse, EditPopupRequest, Relationship, RelationshipResponse, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const loadAllRelationships = createAction(
  '[ManageContractors/API] Get All Relationships',
  props<{ pageNumber: number; pageSize: number, distributorIds: string[] }>()
);

export const loadAllRelationshipsSuccess = createAction(
  '[ManageContractors/API] Get All Relationships Success',
  props<{ relationships: Paginated<Relationship> }>()
);

export const loadAllRelationshipsFailure = createAction('[ManageContractors/API] Get All Relationships Failure');

export const addContractor = createAction(
  '[ManageContractors/API] Get Contractor',
  props<{ uri: string}>()
);


export const addContractorDetails = createAction('[ManageContractors/API] Get Contractor Details',
props<{contractorIds: string[] }>());

export const addContractorDetailsSuccess = createAction('[ManageContractors/API] Get Contractor Details Success',
props<{ contractorDetails: BatchResponse<ContactResponseItem> }>());

export const addContractorDetailsFailure = createAction('[ManageContractors/API] Get Contractor Details Failure')


export const addContractorSuccess = createAction(
  '[ManageContractors/API] Get Contractor Success',
  props<{ contractor: ContractorResponse }>()
);


export const loadDistributorBranches = createAction(
  '[ManageContractors/API] Get Distributor Branches',
  props<{ pageNumber: number, pageSize: number}>()
);


export const loadDistributorBranchesSuccess = createAction(
  '[ManageContractors/API] Get Distributor Branches Success',
  props<{ distributorBranches: Paginated<DistributorResponse> }>()
);

export const loadDistributorBranchesFailure = createAction('[ManageContractors/API] Get Distributor Branches Failure');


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
