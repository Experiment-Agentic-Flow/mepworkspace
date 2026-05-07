import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { Assembly, SpecializedStageItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { createAction, props } from '@ngrx/store';

export const assemblyLoaded = createAction('[Assembly Takeoff] Assembly Loaded', props<{ assembly: Assembly }>());

export const assemblyCountChanged = createAction(
  '[Assembly Takeoff] Assembly Count Changed',
  props<{ count: number }>()
);

export const assemblyLengthChanged = createAction(
  '[Assembly Takeoff] Assembly Length Changed',
  props<{ length: number }>()
);

export const assemblyParallelRunsChanged = createAction(
  '[Assembly Takeoff] Assembly Parallel Runs Changed',
  props<{ parallelRuns: number }>()
);

export const assemblySelected = createAction(
  '[Assembly Takeoff] Assembly Selected',
  props<{ catalog: string; itemId: string; assemblyName: string; assemblyCategory: AssemblyCategory; listId?: string }>()
);

export const specializedStageItemsLoaded = createAction(
  '[Assembly Takeoff] Specialized Stage Items Loaded',
  props<{ items: SpecializedStageItem[] }>()
);

export const specializedStageItemsLoadFailure = createAction('[Assembly Takeoff] Specialized Stage Items Load Failure');

export const takeoffCommitted = createAction('[Assembly Takeoff] Assembly Takeoff Committed');

export const takeoffEdited = createAction('[Assembly Takeoff] Assembly Takeoff Edited', props<{ drawingId: string }>());

export const specializedAssemblyDescriptionChanged = createAction(
  '[Assembly Takeoff] Specialized Assembly Description Changed',
  props<{ description: string }>()
);

export const assemblyItemsAddedToPreview = createAction('[Assembly Takeoff] Assembly Items Added To Preview');

export const previewPriceAndLaborCalculated = createAction(
  '[Assembly Takeoff] Preview Price And Labor Calculated',
  props<{ totalPrice: number; totalLabor: number }>()
);

export const previewPriceAndLaborCalculationFailure = createAction(
  '[Assembly Takeoff] Preview Price And Labor Calculation Failure'
);
