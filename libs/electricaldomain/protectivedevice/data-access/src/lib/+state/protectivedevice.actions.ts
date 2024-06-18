import { createAction, props } from '@ngrx/store';
import { DeviceData, GetCombinationRequest, GetCombinationResponse, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction('[Protective Device Get Filtered]', props<{ getFilteredRequest: GetFilteredRequest }>());
export const getFilteredSuccess = createAction('Protective Device Get Filtered Success', props<{ getFilteredResponse: GetFilteredResponse }>());
export const getFilteredFailure = createAction('Protective Device Get Filtered Failure', props<{ error: any }>());

export const getCombination = createAction('[Protective Device Get Combination]', props<{ getCombinationRequest: GetCombinationRequest }>());
export const getCombinationSuccess = createAction('Protective Device Get Combination Success', props<{ getCombinationResponse: GetCombinationResponse }>());
export const getCombinationFailure = createAction('Protective Device Get Combination Failure', props<{ error: any }>());

export const getDevice = createAction('[Protective Device Get Device]', props<{ getDeviceRequest: GetDeviceRequest }>());
export const getDeviceSuccess = createAction('Protective Device Get Success', props<{ getDeviceResponse: DeviceData }>());
export const getDeviceFailure = createAction('Protective Device Get Device Failure', props<{ error: any }>());