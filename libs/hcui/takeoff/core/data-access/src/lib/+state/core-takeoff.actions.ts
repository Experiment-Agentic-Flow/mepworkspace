import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import { createAction, props } from '@ngrx/store';

// The actions define within this file are core to the takeoff feature and are to be consumed by the various takeoff libraries built around it
// By declaring an action here you are intending for that action to be dispatched by one of those takeoff libraries

// Actions delcared here are NOT intended to be dispatched internally within the shared takeoff libary, this is to ensure we maintain a public / private model.

// Commands
// Can be consumed by components directly via a command stream to enact the command resulting in an associated event where
// neccessary to be dispatched.
//
// For example, the commitTakeoff command will be consumed by the takeoff panel component. The component once having performed
// the operation to commit (form submit) would then dispatch the takeoffPanelCommitted event.

export const updateTakeoffCount = createAction('[Shared Takeoff] Update Takeoff Count', props<{ quantity: number }>());

export const updateTakeoffLength = createAction(
  '[Shared Takeoff] Update Takeoff Length',
  props<{ quantity: number }>()
);

export const updateTakeoffDescription = createAction(
  '[Shared Takeoff] Update Takeoff Description',
  props<{ description: string }>()
);

export const updateTakeoffCatalogNumber = createAction(
  '[Shared Takeoff] Update Takeoff CatalogNumber',
  props<{ catalogNumber: string }>()
);

export const updateTakeoffItemType = createAction(
  '[Shared Takeoff] Update Takeoff ItemType',
  props<{ itemType: string }>()
);

export const updateTakeoffManufacturer = createAction(
  '[Shared Takeoff] Update Takeoff Manufacturer',
  props<{ manufacturer: string }>()
);

export const commitTakeoff = createAction('[Shared Takeoff] Commit Takeoff');

export const cancelTakeoff = createAction('[Shared Takeoff] Cancel Takeoff');

// Events
// To be dispatched by any of the takeoff library that needs to update the shared takeoff state
export const takeoffContentLoading = createAction(
  '[Shared Takeoff] Content Loading',
  props<{ catalog: string; itemId: string }>()
);

export const takeoffContentLoadingFailure = createAction(
  '[Shared Takeoff] Content Loading Failure',
  props<{ error: any }>()
);

export const takeoffCommitSuccess = createAction('[Shared Takeoff] Takeoff Commit Success');

export const takeoffCommitFailure = createAction('[Shared Takeoff] Takeoff Commit Failure');

export const takeoffDetailsLoaded = createAction(
  '[Shared Takeoff] Takeoff Details Loaded',
  props<{ details: TakeoffDetail & { measureType: ItemMeasureType } }>()
);

export const takeoffPriceLoaded = createAction(
  '[Shared Takeoff] Takeoff Price Loaded',
  props<{ price: number; priceQuantity: number }>()
);

export const takeoffPriceCalculated = createAction(
  '[Shared Takeoff] Takeoff Price Calculated',
  props<{ priceTotal: number }>()
);

export const takeoffLaborLoaded = createAction(
  '[Shared Takeoff] Takeoff Labor Loaded',
  props<{ labor: number; laborQuantity: number }>()
);

export const takeoffLaborCalculated = createAction(
  '[Shared Takeoff] Takeoff Labor Calculated',
  props<{ laborTotal: number }>()
);

export const takeoffPriceAndLaborCalculated = createAction(
  '[Shared Takeoff] Takeoff Price And Labor Calculated',
  props<{
    price: number;
    priceQuantity: number;
    priceTotal: number;
    labor: number;
    laborQuantity: number;
    laborTotal: number;
  }>()
);

export const takeoffPriceAndLaborCalculatedFailure = createAction(
  '[Shared Takeoff] Takeoff Price And Labor Calculated Failure'
);

export const measureTypeChanged = createAction(
  '[Shared Takeoff] Measure Type Changed',
  props<{ measureType: ItemMeasureType }>()
);
