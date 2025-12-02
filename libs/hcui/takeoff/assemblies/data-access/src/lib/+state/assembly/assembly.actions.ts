import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { Assembly } from '@hcworkspace/hcui/takeoff/assemblies/model';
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

export const assemblySelected = createAction(
  '[Assembly Takeoff] Assembly Selected',
  props<{ catalog: string; itemId: string; assemblyName: string; assemblyCategory: AssemblyCategory }>()
);

export const takeoffCommitted = createAction('[Assembly Takeoff] Assembly Takeoff Committed');

export const assemblyTakeoffEdited = createAction('[Assembly Takeoff] Assembly Takeoff Edited', props<{ drawingId: string }>());

export const assemblyTakeoffEditSuccess = createAction('[Assembly Takeoff] Assembly Takeoff Edit Success', props<{ drawingId: string }>());

export const assemblyTakeoffEditError = createAction('[Assembly Takeoff] Assembly Takeoff Edit Error', props<{ error: string }>());
