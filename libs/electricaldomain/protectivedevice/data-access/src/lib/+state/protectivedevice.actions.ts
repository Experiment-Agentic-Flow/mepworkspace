import { createAction, props } from '@ngrx/store';
import { GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction('[Protective Device Get Filtered]', props<{ getFilteredRequest: GetFilteredRequest }>());
export const getFilteredSuccess = createAction('Protective Device Get Filtered Success', props<{ getFilteredResponse: GetFilteredResponse }>());
export const getFilteredFailure = createAction('Protective Device Get Filtered Failure', props<{ error: any }>());
