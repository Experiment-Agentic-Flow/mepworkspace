import { createAction, props } from '@ngrx/store';
import { CircuitProtectionDeviceType, DeviceCombination, DeviceCombinationEntity, DeviceDataId } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DeviceData, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction('[Protective Device Get Filtered]', props<{ getFilteredRequest: GetFilteredRequest }>());
export const getFilteredSuccess = createAction('Protective Device Get Filtered Success', props<{ getFilteredResponse: GetFilteredResponse }>());
export const getFilteredFailure = createAction('Protective Device Get Filtered Failure', props<{ error: any }>());

export const getCombinationOptions = createAction('[Protective Device Get Combination Options]', props<{ projectId: string, ownerId: string, locationId: string }>());
export const getCombinationOptionsSuccess = createAction('Protective Device Get Combination Options Success', props<{ deviceCombinationEntity: DeviceCombinationEntity }>());
export const getCombinationOptionsFailure = createAction('Protective Device Get Combination Options Failure', props<{ error: any }>());

export const updateCombinationOptions = createAction('[Protective Device Update Combination Options]',
    props<{ projectId: string, ownerId: string, locationId: string, currentState: DeviceCombination }>());
export const updateCombinationOptionsSuccess = createAction('Protective Device Update Combination Options Success', props<{ deviceCombinationEntity: DeviceCombinationEntity }>());
export const updateCombinationOptionsFailure = createAction('Protective Device Update Combination Options Failure', props<{ error: any }>());

export const changeDevice = createAction('[Protective Device Change Device]',
    props<{ projectId: string, ownerId: string, locationId: string, deviceDataId: DeviceDataId, deviceType: CircuitProtectionDeviceType, isAutoRating: boolean, rating: number }>());

export const addDevice = createAction('[Protective Device Add Device]',
    props<{ projectId: string, ownerId: string, locationId: string, deviceType: CircuitProtectionDeviceType }>());

export const getCurrentlySelectedDevice = createAction('[Protective Device Get Currently Selected Device]', props<{ getDeviceRequest: GetDeviceRequest }>());
export const getCurrentlySelectedDeviceSuccess = createAction('Protective Device Get Currently Selected Device Success', props<{ getDeviceResponse: DeviceData }>());
export const getCurrentlySelectedDeviceFailure = createAction('Protective Device Get Currently Selected Device Failure', props<{ error: any }>());

export const getCombinationOptionsForCable = createAction('[Protective Device Get Combination Options For Cable]', props<{ projectId: string, cableId: string}>());
export const getCombinationOptionsForCableSuccess = createAction('Protective Device Get Combination Options For Cable Success', props<{ deviceCombinationEntityForCable: DeviceCombinationEntity }>());
export const getCombinationOptionsForCableFailure = createAction('Protective Device Get Combination Options For Cable Failure', props<{ error: any }>());