import { createAction, props } from '@ngrx/store';
import { AssignPopupRequest } from '@hcworkspace/sxui/manage-contractors/model';

export const openAssignPopUp = createAction('[ManageContractors/API] Open Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

export const closeAssignPopUp = createAction('[ManageContractors/API] Close Assign Point of Contact Popup', props<{ assignPopupRequest: AssignPopupRequest }>());

