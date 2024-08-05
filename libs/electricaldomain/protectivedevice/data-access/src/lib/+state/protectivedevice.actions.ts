import { createAction, props } from '@ngrx/store';
import { CircuitProtectionDeviceType, DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DeviceData, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction('[Protective Device Get Filtered]', props<{ getFilteredRequest: GetFilteredRequest }>());
export const getFilteredSuccess = createAction('Protective Device Get Filtered Success', props<{ getFilteredResponse: GetFilteredResponse }>());
export const getFilteredFailure = createAction('Protective Device Get Filtered Failure', props<{ error: any }>());

export const getCombinationOptions = createAction('[Protective Device Get Combination Options]', props<{ projectId: string, ownerId: string, locationId: string }>());
export const getCombinationOptionsSuccess = createAction('Protective Device Get Combination Options Success', props<{ deviceCombinationEntity: DeviceCombinationEntity }>());
export const getCombinationOptionsFailure = createAction('Protective Device Get Combination Options Failure', props<{ error: any }>());

export const getDevice = createAction('[Protective Device Get Device]',
    props<{ getDeviceRequest: GetDeviceRequest, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number }>());
export const getDeviceSuccess = createAction('Protective Device Get Success',
    props<{ getDeviceResponse: DeviceData, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number }>());
export const getDeviceFailure = createAction('Protective Device Get Device Failure', props<{ error: any }>());

export const getCurrentlySelectedDevice = createAction('[Protective Device Get Currently Selected Device]', props<{ getDeviceRequest: GetDeviceRequest }>());
export const getCurrentlySelectedDeviceSuccess = createAction('Protective Device Get Currently Selected Device Success', props<{ getDeviceResponse: DeviceData }>());
export const getCurrentlySelectedDeviceFailure = createAction('Protective Device Get Currently Selected Device Failure', props<{ error: any }>());