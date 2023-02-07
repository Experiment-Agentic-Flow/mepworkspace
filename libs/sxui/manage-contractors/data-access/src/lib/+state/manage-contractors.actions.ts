import { createAction, props } from '@ngrx/store';
import { AssignPopupRequest, EditPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

export const openAssignPopUp = createAction('[ManageContractors/API] Open Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

export const closeAssignPopUp = createAction('[ManageContractors/API] Close Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

export const openUploadPopUp = createAction('[ManageContractors/API] Open Upload Price File Popup', props<{ uploadPopupRequest: UploadPopupRequest }>());

export const closeUploadPopUp = createAction('[ManageContractors/API] Close Upload Price File Popup', props<{ uploadPopupRequest: UploadPopupRequest }>());

export const openEditPopUp = createAction('[ManageContractors/API] Open Edit Relationship Popup', props<{ editPopupRequest: EditPopupRequest }>());

export const closeEditPopUp = createAction('[ManageContractors/API] Close Edit Relationship Popup', props<{ editPopupRequest: EditPopupRequest }>());




