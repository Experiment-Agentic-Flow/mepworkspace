import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { createAction, props } from '@ngrx/store';

export const takeoffCommitted = createAction('[Assembly Takeoff] Committed');

export const contentSelected = createAction('[Assembly Takeoff] Content Selected', props<{ catalog: string, itemId: string }>());

export const contentDetailsLoaded = createAction('[Assembly Takeoff] Content Details Loaded', props<{ content: AssemblyContentItem }>());

export const assemblyDetailsLoaded = createAction('[Assembly Takeoff] Assembly Details Loaded', props<{ details: { assemblyType: AssemblyType, assemblyItems: AssemblyContentItem[] } }>());

export const assemblyDetailsLoadedFailure = createAction('[Assembly Takeoff] Assembly Details Loaded Failure', props<{ error: any }>());

export const assemblyCountChanged = createAction('[Assembly Takeoff] Assembly Count Changed', props<{ count: number }>());

export const assemblyLengthChanged = createAction('[Assembly Takeoff] Assembly Length Changed', props<{ length: number }>());

export const calculateAssemblyPriceLaborSuccess = createAction('[Assembly Takeoff] Calculate Assembly Price Labor Success');

export const calculateAssemblyPriceLaborError = createAction('[Assembly Takeoff] Calculate Assembly Price Labor Error');
