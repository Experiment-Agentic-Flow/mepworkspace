import { createAction, props } from '@ngrx/store';

export const toggleResultsFilterPanelOpen = createAction(
  '[Content Search] TOGGLE_RESULTS_FILTER_PANEL_OPEN',
  props<{ isOpen: boolean }>()
);
