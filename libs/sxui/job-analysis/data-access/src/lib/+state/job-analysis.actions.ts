import { createAction, props } from '@ngrx/store';
import { CrossReferencePopUp, ImportCrossReferencePopup, JobsResponseModel } from '@hcworkspace/sxui/job-analysis/model';
import { Paginated } from "@hcworkspace/sxui/procurement-projects/model";

export const openCrossReferencePopUp = createAction('[JobAnalysis/API] Open Cross Reference Popup', props<{ crossReferencePopUp: CrossReferencePopUp }>());
export const closeCrossReferencePopUp = createAction('[JobAnalysis/API] Close Cross Reference Popup', props<{ crossReferencePopUp: CrossReferencePopUp }>());
export const openImportCrossReferencePopUp = createAction('[JobAnalysis/API] Open Import Cross Reference Popup', props<{ importCrossReferencePopUp: ImportCrossReferencePopup }>());
export const closeImportCrossReferencePopUp = createAction('[JobAnalysis/API] Close Import Cross Reference Popup', props<{ importCrossReferencePopUp: ImportCrossReferencePopup }>());
export const getJobsByPriceRequestId = createAction('[JobAnalysis/API] Get jobs by price request id', props<{ priceRequestId: string }>());
export const getJobsByPriceRequestIdSuccess = createAction(
    '[JobAnalysis/API] Get jobs by price request id Success',
    props<{ jobsByPriceRequestId: Paginated<JobsResponseModel> }>()
);
export const getJobsByPriceRequestIdFailure = createAction('[JobAnalysis/API] Get jobs by price request id Failure', props<{
    errorMessage: string
}>());
