import { createAction, props } from '@ngrx/store';
import { GetCombinationRequest, GetCombinationResponse, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction('[Protective Device Get Filtered]', props<{ getFilteredRequest: GetFilteredRequest }>());
export const getFilteredSuccess = createAction('Protective Device Get Filtered Success', props<{ getFilteredResponse: GetFilteredResponse }>());
export const getFilteredFailure = createAction('Protective Device Get Filtered Failure', props<{ error: any }>());

export const getCombination = createAction('[Protective Device Get Combination]', props<{ getCombinationRequest: GetCombinationRequest }>());
export const getCombinationSuccess = createAction('Protective Device Get Combination Success', props<{ getCombinationResponse: GetCombinationResponse }>());
export const getCombinationFailure = createAction('Protective Device Get Combination Failure', props<{ error: any }>());