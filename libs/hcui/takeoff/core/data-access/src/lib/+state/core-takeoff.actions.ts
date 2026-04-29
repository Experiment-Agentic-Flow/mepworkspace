import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffDetail } from '@hcworkspace/hcui/takeoff/core/model';
import { createAction, props } from '@ngrx/store';

// The actions define within this file are core to the takeoff feature and are to be consumed by the various takeoff libraries built around it
// By declaring an action here you are intending for that action to be dispatched by one of those takeoff libraries

// Actions delcared here are NOT intended to be dispatched internally within the Core Takeoff libary, this is to ensure we maintain a public / private model.
export const updateTakeoffCount = createAction('[Core Takeoff] Update Takeoff Count', props<{ quantity: number }>());

export const updateTakeoffLength = createAction('[Core Takeoff] Update Takeoff Length', props<{ quantity: number }>());
export const commitTakeoff = createAction('[Core Takeoff] Commit Takeoff');
export const cancelTakeoff = createAction('[Core Takeoff] Cancel Takeoff');

// Events
// To be dispatched by any of the takeoff library that needs to update the Core Takeoff state
export const contentLoading = createAction(
  '[Core Takeoff] Content Loading',
  props<{ catalog: string; itemId: string; isLinked?: boolean; isTwoStageCommit?: boolean }>()
);

export const contentLoadingFailure = createAction('[Core Takeoff] Content Loading Failure', props<{ error: any }>());

export const contentLoadingForEdit = createAction('[Core Takeoff] Content Loading For Edit', props<{ id: string }>());

export const takeoffCommitSuccess = createAction('[Core Takeoff] Takeoff Commit Success');

export const takeoffEditSuccess = createAction(
  '[Core Takeoff] Takeoff Edit Success',
  props<{ id: string; description: string }>()
);

export const takeoffEditFailure = createAction('[Core Takeoff] Takeoff Edit Failure');

export const takeoffCommitFailure = createAction('[Core Takeoff] Takeoff Commit Failure');

// HON-26326 - Simpliy payload to be flat list typed as TakeoffDetail + TakeoffMeasure
export const detailsLoaded = createAction(
  '[Core Takeoff] Details Loaded',
  props<{
    count?: number;
    details: TakeoffDetail & { measureType: ItemMeasureType };
    length?: number;
    isLinked?: boolean;
    isLengthAndCount?: boolean; // HON-26282 - Investigate core takeoff supporting length and count measure
  }>()
);

export const pricingLoaded = createAction(
  '[Core Takeoff] Pricing Loaded',
  props<{ price: number; priceQuantity: number }>()
);

export const priceTotalCalculated = createAction(
  '[Core Takeoff] Price Total Calculated',
  props<{ priceTotal: number }>()
);

export const laborLoaded = createAction(
  '[Core Takeoff] Labor Loaded',
  props<{ labor: number; laborQuantity: number; laborValues?: {} }>()
);

export const laborTotalCalculated = createAction(
  '[Core Takeoff] Labor Total Calculated',
  props<{ laborTotal: number }>()
);

export const priceAndLaborCalculated = createAction(
  '[Core Takeoff] Price And Labor Calculated',
  props<{
    price: number;
    priceQuantity: number;
    priceTotal: number;
    labor: number;
    laborQuantity: number;
    laborTotal: number;
  }>()
);

export const priceAndLaborCalculatedFailure = createAction('[Core Takeoff] Price And Labor Calculated Failure');

export const measureTypeChanged = createAction(
  '[Core Takeoff] Measure Type Changed',
  props<{ measureType: ItemMeasureType; isLengthAndCount?: boolean }>()
);

export const descriptionUpdated = createAction('[Core Takeoff] Description Updated', props<{ description: string }>());

export const catalogNumberUpdated = createAction(
  '[Core Takeoff] CatalogNumber Updated',
  props<{ catalogNumber: string }>()
);

export const itemTypeUpdated = createAction('[Core Takeoff] ItemType Updated', props<{ itemType: string }>());

export const manufacturerUpdated = createAction(
  '[Core Takeoff] Manufacturer Updated',
  props<{ manufacturer: string }>()
);

export const generateNewItemId = createAction('[Core Takeoff] Generate New Item Id');
