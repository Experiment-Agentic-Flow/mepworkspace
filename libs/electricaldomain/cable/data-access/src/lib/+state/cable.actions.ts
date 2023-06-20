import { createAction, props } from '@ngrx/store';
import { CableEntity, CableEuroClassification, EuroClass, CableEuroClassificationOptions } from './cable.models';

export const initCable = createAction('[Cable Page] Init');
export const loadCableSuccess = createAction('[Cable/API] Load Cable Success', props<{ cable: CableEntity[] }>());
export const loadCableFailure = createAction('[Cable/API] Load Cable Failure', props<{ error: any }>());

export const getCableOptions = createAction('[Get Cable Options]', props<{projectId: string, cableId: string}>());
export const getCableOptionsSuccess = createAction('[Cable/GetCableOptions}] Success', props<{cable: CableEntity}>());
export const getCableOptionsFailure = createAction('[Cable/GetCableOptions}] Failure', props<{error: any}>());

export const getCableEuroClassificationOptions = createAction('[Get Cable Euro Classification Options]', props<{euroClass: EuroClass}>());
export const getCableEuroClassificationOptionsSuccess = createAction('[Cable/GetCableEuroClassificationOptions}] Success', props<{cableEuroClassificationOptions: CableEuroClassificationOptions}>());
export const getCableEuroClassificationOptionsFailure = createAction('[Cable/GetCableEuroClassificationOptions}] Failure', props<{error: any}>());

export const setCableEuroClassification = createAction('[Set Cable Euro Classification]', props<{cableEuroClassification: CableEuroClassification}>());
