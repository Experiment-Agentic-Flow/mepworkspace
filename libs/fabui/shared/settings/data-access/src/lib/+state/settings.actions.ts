import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { createAction, props } from '@ngrx/store';

export const getWorkshops = createAction('[FabSettings] Get Workshops', props<{ apiMessagesContext?: string }>());
export const getWorkshopsSuccess = createAction(
  '[FabSettings] Get Workshops Success',
  props<{ workshops: Workshop[] }>()
);
export const getWorkshopsFailure = createAction('[FabSettings] Get Workshops Failure', props<{ error: unknown }>());

export const createWorkshop = createAction(
  '[FabSettings] Create Workshop',
  props<{ workshop: { name: string }; apiMessagesContext?: string }>()
);
export const createWorkshopSuccess = createAction(
  '[FabSettings] Create Workshop Success',
  props<{ workshop: Workshop }>()
);
export const createWorkshopFailure = createAction(
  '[FabSettings] Create Workshop Failure',
  props<{ error: unknown; isConflict: boolean }>()
);

export const updateWorkshop = createAction(
  '[FabSettings] Update Workshop',
  props<{ id: string; workshop: { name: string }; apiMessagesContext?: string }>()
);
export const updateWorkshopSuccess = createAction(
  '[FabSettings] Update Workshop Success',
  props<{ workshop: Workshop }>()
);
export const updateWorkshopFailure = createAction(
  '[FabSettings] Update Workshop Failure',
  props<{ error: unknown; isConflict: boolean }>()
);

export const patchWorkshopName = createAction(
  '[FabSettings] Patch Workshop Name',
  props<{ id: string; name: string; apiMessagesContext?: string }>()
);
export const patchWorkshopNameSuccess = createAction(
  '[FabSettings] Patch Workshop Name Success',
  props<{ workshop: Workshop }>()
);
export const patchWorkshopNameFailure = createAction(
  '[FabSettings] Patch Workshop Name Failure',
  props<{ error: unknown; isConflict: boolean }>()
);

export const deleteWorkshop = createAction(
  '[FabSettings] Delete Workshop',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const deleteWorkshopSuccess = createAction('[FabSettings] Delete Workshop Success', props<{ id: string }>());
export const deleteWorkshopFailure = createAction('[FabSettings] Delete Workshop Failure', props<{ error: unknown }>());
