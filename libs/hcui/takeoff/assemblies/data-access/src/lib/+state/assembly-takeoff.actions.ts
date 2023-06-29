import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { createAction, props } from '@ngrx/store';

export const takeoffCommitted = createAction('[Assembly Takeoff] Committed');

export const contentSelected = createAction(
  '[Assembly Takeoff] Content Selected',
  props<{ catalog: string; itemId: string }>()
);

export const contentDetailsLoaded = createAction(
  '[Assembly Takeoff] Content Details Loaded',
  props<{ content: AssemblyContentItem }>()
);

export const assemblyDetailsLoaded = createAction(
  '[Assembly Takeoff] Assembly Details Loaded',
  props<{ details: { assemblyType: AssemblyType; assemblyItems: AssemblyContentItem[] } }>()
);

export const assemblyCountChanged = createAction(
  '[Assembly Takeoff] Assembly Count Changed',
  props<{ count: number }>()
);

export const assemblyLengthChanged = createAction(
  '[Assembly Takeoff] Assembly Length Changed',
  props<{ length: number }>()
);

export const calculateAssemblyPriceLaborSuccess = createAction(
  '[Assembly Takeoff] Calculate Assembly Price Labor Success'
);

export const calculateAssemblyPriceLaborError = createAction('[Assembly Takeoff] Calculate Assembly Price Labor Error');

export const addAssemblyComponentItem = createAction(
  '[Assembly Takeoff] Add an Assembly Component Item',
  props<{ updates: { assemblyItem: EstimateLineItem, assemblyType: AssemblyType } }>()
);

export const assemblyItemHowOftenChanged = createAction(
  '[Assembly Takeoff] Assembly Item How Often Changed',
  props<{ itemId: string; frequency: number }>()
);

export const assemblyItemHowManyChanged = createAction(
  '[Assembly Takeoff] Assembly Item How Many Changed',
  props<{ itemId: string; count: number }>()
);

export const assemblyItemMeasureTypeChanged = createAction(
  '[Assembly Takeoff] Assembly Item Measure Type Changed',
  props<{ itemId: string; measureType: ItemMeasureType }>()
);

export const assemblyTypeChanged = createAction(
  '[Assembly Takeoff] Assembly Type Changed',
  props<{ assemblyType: AssemblyType }>()
);

export const assemblyItemDeleted = createAction(
  '[Assembly Takeoff] Assembly Item Deleted',
  props<{ itemId: string }>()
);
