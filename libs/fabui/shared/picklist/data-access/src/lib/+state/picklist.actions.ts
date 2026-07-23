import { createAction, props } from '@ngrx/store';
import { GetPicklistValuesResponse, PickList, PickListName } from '@hcworkspace/fabui/shared/picklist/models';

export const getPickList = createAction('[FabPickList] Get PickList', props<{ list: PickListName[] }>());
export const getPickListSuccess = createAction(
  '[FabPickList] Get PickList Success',
  props<{ picklist: PickList[]; response: GetPicklistValuesResponse }>()
);
export const getPickListFailure = createAction('[FabPickList] Get PickList Failure', props<{ error: any }>());
