import { createAction, props } from '@ngrx/store';
import {
  AssignPopupRequest,
  BatchResponse,
  ContactResponseItem,
  DistributorContactModel,
  DistributorContactOperationsModel,
  DistributorResponse,
  DistributorUserModel,
  DistributorUserResponseModel,
  EditPopupRequest,
  Relationship,
  UpdateRelationshipDetailsRequest,
  UploadPopupRequest,
} from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const loadAllRelationships = createAction(
  '[ManageContractors/API] Get All Relationships',
  props<{ pageNumber: number; pageSize: number; distributorIds: string[] }>()
);

export const loadAllRelationshipsSuccess = createAction(
  '[ManageContractors/API] Get All Relationships Success',
  props<{ relationships: Paginated<Relationship> }>()
);

export const loadAllRelationshipsFailure = createAction('[ManageContractors/API] Get All Relationships Failure');

export const loadContractorDetails = createAction(
  '[ManageContractors/API] Get Contractor Details',
  props<{ contractorIds: string[] }>()
);

export const loadContractorDetailsSuccess = createAction(
  '[ManageContractors/API] Get Contractor Details Success',
  props<{ contractorDetails: BatchResponse<ContactResponseItem> }>()
);

export const loadContractorDetailsFailure = createAction('[ManageContractors/API] Get Contractor Details Failure');

export const loadDistributorBranches = createAction(
  '[ManageContractors/API] Get Distributor Branches',
  props<{ pageNumber: number; pageSize: number }>()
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

export const updatedRelationshipDetailsSuccess = createAction(
  '[ManageContractors/API] Edit Relationship Details Success'
);

export const updatedRelationshipDetailsFailure = createAction(
  '[ManageContractors/API] Edit Relationship Details Failure'
);

export const loadPriceColumns = createAction(
  '[DistributorFiles/API] Get Price Columns',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadPriceColumnsSuccess = createAction(
  '[DistributorFiles/API] Get Price Columns Success',
  props<{ priceColumns: Paginated<string> }>()
);

export const loadPriceColumnsFailure = createAction('[DistributorFiles/API] Get Price Columns Failure');

export const loadDistributorUsers = createAction(
  '[ManageContractors/API] Get Distributor Users',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadDistributorUsersSuccess = createAction(
  '[ManageContractors/API] Get Distributor Users Success',
  props<{ distributorUsers: Paginated<DistributorUserResponseModel> }>()
);

export const loadDistributorUsersFailure = createAction(
  '[ManageContractors/API] Get Distributor Users Failure',
  props<{
    errorMessage: string;
  }>()
);

export const loadDistributorContacts = createAction(
  '[ManageContractors/API] Get Distributor Contacts',
  props<{ pageNumber: number; pageSize: number; relationshipId: string }>()
);

export const loadDistributorContactsSuccess = createAction(
  '[ManageContractors/API] Get Distributor Contacts Success',
  props<{ distributorContacts: Paginated<DistributorContactModel> }>()
);

export const loadDistributorContactsFailure = createAction(
  '[ManageContractors/API] Get Distributor Contacts Failure',
  props<{
    errorMessage: string;
  }>()
);

export const updateDistributorContacts = createAction(
  '[DistributorContacts/API] Update Distributor Contacts',
  props<{ contact: DistributorUserModel; relationshipId: string }>()
);

export const updateDistributorContactsSuccess = createAction(
  '[DistributorContacts/API] Update Distributor Contacts Success'
);

export const updateDistributorContactsFailure = createAction(
  '[DistributorContacts/API] Update Distributor Contacts Failure',
  props<{
    errorMessage: string;
  }>()
);

export const resetDistributorContactsData = createAction('[DistributorContacts/API] Reset Distributor Contacts');
export const clearEditRelationshipPriceColumnData = createAction(
  '[DistributorContacts/API] Clear Relationship Price Column Data'
);

export const updateDistributorContact = createAction(
  '[DistributorContacts/API] Update Distributor Contact Settings',
  props<{ updatedSettings: { contactId: string; operation: DistributorContactOperationsModel }[] }>()
);

export const updateDistributorContactSuccess = createAction(
  '[DistributorContacts/API] Update Distributor Contact Settings Success'
);

export const updateDistributorContactFailure = createAction(
  '[DistributorContacts/API] Update Distributor Contact Settings Failure',
  props<{
    errorMessage: string;
  }>()
);

export const deleteDistributorContact = createAction(
  '[DistributorContacts/API] Delete Distributor Contact',
  props<{ contactIds: string[] }>()
);

export const deleteDistributorContactSuccess = createAction(
  '[DistributorContacts/API] Delete Distributor Contact Success'
);

export const deleteDistributorContactFailure = createAction(
  '[DistributorContacts/API] Delete Distributor Contact Failure',
  props<{
    errorMessage: string;
  }>()
);

export const resetContractorsGridData = createAction('[ManageContractors] Reset Contractor Grid Data');
