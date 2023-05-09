import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { createAction, props } from '@ngrx/store';

export const openPriceFileUploadPopUp = createAction('[PriceFileProcessing/API] Open Price File Upload Popup', props<{ priceFileUploadPopupRequest: PriceFileUploadPopupRequest }>());

export const closePriceFileUploadPopUp = createAction('[PriceFileProcessing/API] Close Price File Upload Popup', props<{ priceFileUploadPopupRequest: PriceFileUploadPopupRequest }>());