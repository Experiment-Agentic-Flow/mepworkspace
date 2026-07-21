import { createAction, props } from '@ngrx/store';
import {
  CrossReferencePopUp,
  ImportCrossReferencePopup,
  JobsResponseModel,
} from '@hcworkspace/sxui/job-analysis/model';

export const openCrossReferencePopUp = createAction(
  '[JobAnalysis/API] Open Cross Reference Popup',
  props<{ crossReferencePopUp: CrossReferencePopUp }>()
);
export const closeCrossReferencePopUp = createAction(
  '[JobAnalysis/API] Close Cross Reference Popup',
  props<{ crossReferencePopUp: CrossReferencePopUp }>()
);
export const openImportCrossReferencePopUp = createAction(
  '[JobAnalysis/API] Open Import Cross Reference Popup',
  props<{ importCrossReferencePopUp: ImportCrossReferencePopup }>()
);
export const closeImportCrossReferencePopUp = createAction(
  '[JobAnalysis/API] Close Import Cross Reference Popup',
  props<{ importCrossReferencePopUp: ImportCrossReferencePopup }>()
);
export const loadJobsByPriceRequestId = createAction(
  '[JobAnalysis/API] Load jobs by price request id',
  props<{ skip: number }>()
);
export const loadJobsByPriceRequestIdSuccess = createAction(
  '[JobAnalysis/API] Load jobs by price request id Success',
  props<{ jobs: JobsResponseModel }>()
);
export const loadJobsByPriceRequestIdFailure = createAction(
  '[JobAnalysis/API] Load jobs by price request id Failure',
  props<{
    errorMessage: string;
  }>()
);
export const setSelectedPriceRequestId = createAction(
  '[JobAnalysis/API] Set selected price request id',
  props<{ priceRequestId: string }>()
);
