import { createAction, props } from '@ngrx/store';
import { CableEntity, ViewCable, CableEuroClassification, EuroClass, CableEuroClassificationOptions } from './cable.models';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';

export const getCableOptions = createAction('[Get Cable Options]', props<{projectId: string, cableId: string}>());
export const getCableOptionsSuccess = createAction('[Cable/GetCableOptions] Success', props<{cable: CableEntity}>());
export const getCableOptionsFailure = createAction('[Cable/GetCableOptions] Failure', props<{error: any}>());

export const applyCableChanges = createAction('[Apply Cable Changes]', props<{projectId: string, cableId: string, cable: ViewCable}>());
export const applyCableChangesSuccess = createAction('[Apply Cable Changes] Success', props<{applyResponse: ApplyResponse}>());
export const applyCableChangesFailure = createAction('[Apply Cable Changes] Failure', props<{error: any}>());

export const getCableEuroClassificationOptions = createAction('[Get Cable Euro Classification Options]', props<{euroClass: EuroClass}>());
export const getCableEuroClassificationOptionsSuccess = createAction('[Cable/GetCableEuroClassificationOptions] Success', props<{cableEuroClassificationOptions: CableEuroClassificationOptions}>());
export const getCableEuroClassificationOptionsFailure = createAction('[Cable/GetCableEuroClassificationOptions] Failure', props<{error: any}>());

export const setCableEuroClassification = createAction('[Set Cable Euro Classification]', props<{cableEuroClassification: CableEuroClassification}>());