import { createAction, props } from '@ngrx/store';
import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';

export const loadAllRelationships = createAction(
  '[ManageContractors/API] Get All Relationships',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadAllRelationshipsSuccess = createAction(
  '[ManageContractors/API] Get All Relationships Success',
  props<{ relationships: Paginated<any> }>()
);

export const loadAllRelationshipsFailure = createAction('[ManageContractors/API] Get All Relationships Failure');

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
