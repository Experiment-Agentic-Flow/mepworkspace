import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { Assembly, AssemblyItem, SpecializedStageItem, StageHeader } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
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
  props<{
    catalog: string;
    itemId: string;
    assemblyName: string;
    assemblyCategory: AssemblyCategory;
    listId?: string;
  }>()
);

export const specializedStageItemsLoaded = createAction(
  '[Assembly Takeoff] Specialized Stage Items Loaded',
  props<{ items: SpecializedStageItem[]; listId?: string; append: boolean }>()
);

export const specializedStageItemsRequested = createAction(
  '[Assembly Takeoff] Specialized Stage Items Requested',
  props<{ id: string; listId?: string; append: boolean }>()
);

export const specializedStageItemsLoadFailure = createAction('[Assembly Takeoff] Specialized Stage Items Load Failure');

export const takeoffCommitted = createAction('[Assembly Takeoff] Assembly Takeoff Committed');

export const takeoffEdited = createAction('[Assembly Takeoff] Assembly Takeoff Edited', props<{ drawingId: string }>());

export const specializedAssemblyDescriptionChanged = createAction(
  '[Assembly Takeoff] Specialized Assembly Description Changed',
  props<{ description: string }>()
);

export const specializedStageItemSelected = createAction(
  '[Assembly Takeoff] Specialized Stage Item Selected',
  props<{ item: SpecializedStageItem }>()
);

export const specializedStageItemDetailsLoaded = createAction(
  '[Assembly Takeoff] Specialized Stage Item Details Loaded',
  props<{ items: AssemblyItem[] }>()
);

export const specializedStageItemDetailsLoadFailure = createAction(
  '[Assembly Takeoff] Specialized Stage Item Details Load Failure'
);

export const stageCountChanged = createAction('[Assembly Takeoff] Stage Count Changed', props<{ count: number }>());

export const stageLengthChanged = createAction('[Assembly Takeoff] Stage Length Changed', props<{ length: number }>());

export const numberOfRunsChanged = createAction(
  '[Assembly Takeoff] Number Of Runs Changed',
  props<{ numberOfRuns: number }>()
);

export const lengthMultiplierChanged = createAction(
  '[Assembly Takeoff] Length Multiplier Changed',
  props<{ lengthMultiplier: number }>()
);

export const lengthAdditionChanged = createAction(
  '[Assembly Takeoff] Length Addition Changed',
  props<{ lengthAddition: number }>()
);

export const stageItemAddedToPreview = createAction(
  '[Assembly Takeoff] Stage Item Added To Preview',
  props<{ itemId: string; totalPrice?: number; totalLabor?: number }>()
);

export const stagePriceAndLaborCalculated = createAction(
  '[Assembly Takeoff] Stage Price And Labor Calculated',
  props<{ totalPrice: number; totalLabor: number }>()
);

export const specializedStageItemDeselected = createAction('[Assembly Takeoff] Specialized Stage Item Deselected');

export const assemblyCategoryChanged = createAction(
  '[Assembly Takeoff] Assembly Category Changed',
  props<{ category: AssemblyCategory }>()
);

export const designationDrawAndCommit = createAction(
  '[Assembly Takeoff] Designation Draw And Commit',
  props<{ resultsToDraw: ResultsToDraw; itemId: string; name: string }>()
);
