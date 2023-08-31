import { createAction, props } from '@ngrx/store';

export const toggleCreateViewDialog = createAction(
  '[MepGridViews] Toggle Create View Dialog', props<{ state: boolean }>());