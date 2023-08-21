import { createAction, props } from '@ngrx/store';

export const setActiveIndustry = createAction('[Favorite-lists] Set active industry', props<{ industry: string }>());


