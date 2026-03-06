import { createAction, props } from '@ngrx/store';
import {
  ApplyResponse,
  CircuitProtectionDeviceType,
  DeviceCombination,
  DeviceCombinationEntity,
  DeviceCombinationEntityByLocationId,
  DeviceDataId,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { DeviceData, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

export const getFiltered = createAction(
  '[Protective Device Get Filtered]',
  props<{ getFilteredRequest: GetFilteredRequest }>()
);
export const getFilteredSuccess = createAction(
  '[Protective Device Get Filtered] Success',
  props<{ getFilteredResponse: GetFilteredResponse }>()
);
export const getFilteredFailure = createAction('[Protective Device Get Filtered] Failure', props<{ error: any }>());

export const getCombinationOptions = createAction(
  '[Protective Device Get Combination Options]',
  props<{ projectId: string; ownerId: string; locationId: string }>()
);
export const getCombinationOptionsSuccess = createAction(
  '[Protective Device Get Combination Options] Success',
  props<{ deviceCombinationEntity: DeviceCombinationEntity }>()
);
export const getCombinationOptionsFailure = createAction(
  '[Protective Device Get Combination Options] Failure',
  props<{ error: any }>()
);

export const updateCombinationOptions = createAction(
  '[Protective Device Update Combination Options]',
  props<{ projectId: string; ownerId: string; locationId: string; currentState: DeviceCombination }>()
);
export const updateCombinationOptionsSuccess = createAction(
  '[Protective Device Update Combination Options] Success',
  props<{ deviceCombinationEntity: DeviceCombinationEntity }>()
);
export const updateCombinationOptionsFailure = createAction(
  '[Protective Device Update Combination Options] Failure',
  props<{ error: any }>()
);

export const changeDeviceUpdateCombinationOptions = createAction(
  '[Protective Device Change Device Update Combination Options]',
  props<{ projectId: string; ownerId: string; locationId: string; currentState: DeviceCombination }>()
);

export const applyCombinationChanges = createAction(
  '[Protective Device Apply Combination Changes]',
  props<{ projectId: string; ownerId: string; locationId: string; triggeredFrom?: string }>()
);
export const applyCombinationChangesSuccess = createAction(
  '[Protective Device Apply Combination Changes] Success',
  props<{ applyResponse: ApplyResponse }>()
);
export const applyCombinationChangesFailure = createAction(
  '[Protective Device Apply Combination Changes] Failure',
  props<{ error: any }>()
);
export const emitCombinationTriggeredEvents = createAction(
  '[Protective Device Emit Combination Triggered Events]',
  props<{ eventIds: string[] }>()
);
export const emitCombinationTriggeredEventsSuccess = createAction(
  '[Protective Device Emit Combination Triggered Events] Success'
);
export const emitCombinationTriggeredEventsFailure = createAction(
  '[Protective Device Emit Combination Triggered Events] Failure'
);

export const changeDevice = createAction(
  '[Protective Device Change Device]',
  props<{
    projectId: string;
    ownerId: string;
    locationId: string;
    deviceDataId: DeviceDataId;
    deviceType: CircuitProtectionDeviceType;
    isAutoRating: boolean;
    rating: number;
  }>()
);
export const addDevice = createAction(
  '[Protective Device Add Device]',
  props<{ projectId: string; ownerId: string; locationId: string; deviceType: CircuitProtectionDeviceType }>()
);
export const removeDevice = createAction(
  '[Protective Device Remove Device]',
  props<{ projectId: string; ownerId: string; locationId: string; deviceType: CircuitProtectionDeviceType }>()
);

export const getCurrentlySelectedDevice = createAction(
  '[Protective Device Get Currently Selected Device]',
  props<{ getDeviceRequest: GetDeviceRequest }>()
);
export const getCurrentlySelectedDeviceSuccess = createAction(
  '[Protective Device Get Currently Selected Device] Success',
  props<{ getDeviceResponse: DeviceData }>()
);
export const getCurrentlySelectedDeviceFailure = createAction(
  '[Protective Device Get Currently Selected Device] Failure',
  props<{ error: any }>()
);

export const getCombinationOptionsForConductor = createAction(
  '[Protective Device Get Combination Options For Conductor]',
  props<{ projectId: string; conductorId: string }>()
);
export const getCombinationOptionsForConductorSuccess = createAction(
  '[Protective Device Get Combination Options For Conductor] Success',
  props<{ deviceCombinationEntity: DeviceCombinationEntity }>()
);
export const getCombinationOptionsForConductorFailure = createAction(
  '[Protective Device Get Combination Options For Conductor] Failure',
  props<{ error: any }>()
);

export const getBulkCombinationOptions = createAction(
  '[Protective Device Get Bulk Combination Options]',
  props<{ projectId: string; ownerId: string }>()
);
export const getBulkCombinationOptionsSuccess = createAction(
  '[Protective Device Get Bulk Combination Options] Success',
  props<{ getBulkCombinationOptionsResponse: DeviceCombinationEntityByLocationId }>()
);
export const getBulkCombinationOptionsFailure = createAction(
  '[Protective Device Get Bulk Combination Options] Failure',
  props<{ error: any }>()
);

export const setIsExemptFromEarthFaultSelectivityChecks = createAction(
  '[Protective Device Set Is Exempt From Earth Fault Selectivity Checks]',
  props<{ isExemptFromEarthFaultSelectivityChecks: boolean; deviceType: CircuitProtectionDeviceType }>()
);
