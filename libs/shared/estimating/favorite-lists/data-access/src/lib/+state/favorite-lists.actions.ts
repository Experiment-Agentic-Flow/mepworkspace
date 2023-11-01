import { createAction, props } from '@ngrx/store';

export const industrySelected = createAction('[Favorite-lists] Set active industry', props<{ industry: string }>());
export const clearState = createAction('[Favorite-lists] Clear state');

