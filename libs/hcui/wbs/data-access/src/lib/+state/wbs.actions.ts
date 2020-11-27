import { createAction, props } from '@ngrx/store';

export const loadWbss = createAction('[Wbs] Load Wbss');

export const loadWbssSuccess = createAction('[Wbs] Load Wbss Success', props<{ data: any }>());

export const loadWbssFailure = createAction('[Wbs] Load Wbss Failure', props<{ error: any }>());
