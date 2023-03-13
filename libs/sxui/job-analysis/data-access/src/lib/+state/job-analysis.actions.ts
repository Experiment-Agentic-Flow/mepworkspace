import { createAction, props } from '@ngrx/store';
import { CrossReferencePopUp } from '@hcworkspace/sxui/job-analysis/model';

export const openCrossReferencePopUp = createAction('[JobAnalysis/API] Open Cross Reference Popup', props<{ crossReferencePopUp: CrossReferencePopUp }>());
export const closeCrossReferencePopUp = createAction('[JobAnalysis/API] Close Cross Reference Popup', props<{ crossReferencePopUp: CrossReferencePopUp }>());


