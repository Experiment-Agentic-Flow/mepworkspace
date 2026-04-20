import { Workshop } from '@hcworkspace/fabui/shared/settings';
import { createAction, props } from '@ngrx/store';

export const getWorkshops = createAction('[FabSettings] Get Workshops', props<{ apiMessagesContext?: string }>());
export const getWorkshopsSuccess = createAction(
  '[FabSettings] Get Workshops Success',
  props<{ workshops: Workshop[] }>()
);
export const getWorkshopsFailure = createAction('[FabSettings] Get Workshops Failure', props<{ error: unknown }>());
