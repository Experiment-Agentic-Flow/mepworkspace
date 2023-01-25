import { createAction, props } from '@ngrx/store';
import { ManageContractorsEntity } from './manage-contractors.models';

export const initManageContractors = createAction('[ManageContractors Page] Init');

export const loadManageContractorsSuccess = createAction(
  '[ManageContractors/API] Load ManageContractors Success',
  props<{ manageContractors: ManageContractorsEntity[] }>()
);

export const loadManageContractorsFailure = createAction(
  '[ManageContractors/API] Load ManageContractors Failure',
  props<{ error: any }>()
);


export const openAssignPopUp = createAction('[ManageContractors/API] Open Assign Point of Contact Popup', props<{ payload: boolean }>());
