import { createAction, props } from '@ngrx/store';
import { ManageContractorsEntity } from './manage-contractors.models';
import { AssignPopupRequest, UploadPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

export const openAssignPopUp = createAction('[ManageContractors/API] Open Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

export const closeAssignPopUp = createAction('[ManageContractors/API] Close Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

export const openUploadPopUp = createAction('[ManageContractors/API] Open Upload Price File Popup', props<{ uploadPopupRequest: UploadPopupRequest }>());

export const closeUploadPopUp = createAction('[ManageContractors/API] Open Upload Price File Popup', props<{ uploadPopupRequest: UploadPopupRequest }>());



