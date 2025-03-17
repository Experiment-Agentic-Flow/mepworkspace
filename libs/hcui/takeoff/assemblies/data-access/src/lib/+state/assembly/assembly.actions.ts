import { Assembly } from "@hcworkspace/hcui/takeoff/assemblies/model";
import { createAction, props } from "@ngrx/store";

export const assemblyLoaded = createAction(
  '[Assembly Takeoff] Assembly Loaded',
  props<{ assembly: Assembly }>()
);

export const assemblyCountChanged = createAction(
  '[Assembly Takeoff] Assembly Count Changed',
  props<{ count: number }>()
);

export const assemblyLengthChanged = createAction(
  '[Assembly Takeoff] Assembly Length Changed',
  props<{ length: number }>()
);

export const assemblySelected = createAction(
  '[Assembly Takeoff] Assembly Selected',
  props<{ catalog: string; itemId: string, name: string }>()
);

export const designationSelected = createAction(
  '[Assembly Takeoff] Designation Selected',
  props<{ catalog: string; itemId: string, name: string }>()
);

export const takeoffCommitted = createAction('[Assembly Takeoff] Assembly Takeoff Committed');

export const takeoffEdited = createAction('[Assembly Takeoff] Assembly Takeoff Edited');
