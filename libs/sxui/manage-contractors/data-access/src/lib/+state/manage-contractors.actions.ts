import { createAction, props } from '@ngrx/store';
import {
  AssignPopupRequest,
  BatchResponse,
  ContactResponseItem,
  DistributorResponse,
  EditPopupRequest,
  Relationship,
  UpdateRelationshipDetailsRequest,
  UploadPopupRequest
} from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorUserResponseModel } from '../../../../model/src/lib/models/distributor-user-response.model';

export const loadAllRelationships = createAction(
  '[ManageContractors/API] Get All Relationships',
  props<{ pageNumber: number; pageSize: number, distributorIds: string[] }>()
);

export const loadAllRelationshipsSuccess = createAction(
  '[ManageContractors/API] Get All Relationships Success',
  props<{ relationships: Paginated<Relationship> }>()
);

export const loadAllRelationshipsFailure = createAction('[ManageContractors/API] Get All Relationships Failure');


export const loadContractorDetails = createAction('[ManageContractors/API] Get Contractor Details',
  props<{ contractorIds: string[] }>());

export const loadContractorDetailsSuccess = createAction('[ManageContractors/API] Get Contractor Details Success',
  props<{ contractorDetails: BatchResponse<ContactResponseItem> }>());

export const loadContractorDetailsFailure = createAction('[ManageContractors/API] Get Contractor Details Failure');


export const loadDistributorBranches = createAction(
  '[ManageContractors/API] Get Distributor Branches',
  props<{ pageNumber: number, pageSize: number }>()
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

export const updatedRelationshipDetails = createAction(
  '[ManageContractors/API] Edit Relationship Details',
  props<{ relationshipId: string; operations: UpdateRelationshipDetailsRequest[] }>()
);

export const updatedRelationshipDetailsSuccess = createAction('[ManageContractors/API] Edit Relationship Details Success');

export const updatedRelationshipDetailsFailure = createAction('[ManageContractors/API] Edit Relationship Details Failure');

export const loadDistributorContacts = createAction(
  '[ManageContractors/API] Get Distributor Contacts',
  props<{ pageNumber: number, pageSize: number }>()
);

export const loadDistributorContactsSuccess = createAction(
  '[ManageContractors/API] Get Distributor Contacts Success',
  props<{ distributorContacts: Paginated<DistributorUserResponseModel> }>()
);

export const loadDistributorContactsFailure = createAction('[ManageContractors/API] Get Distributor Contacts Failure');

export const loadPriceColumns = createAction(
  '[DistributorFiles/API] Get Price Columns',
  props<{ pageNumber: number, pageSize: number }>()
);

export const loadPriceColumnsSuccess = createAction(
  '[DistributorFiles/API] Get Price Columns Success',
  props<{ priceColumns: Paginated<string> }>()
);

export const loadPriceColumnsFailure = createAction('[DistributorFiles/API] Get Price Columns Failure');

