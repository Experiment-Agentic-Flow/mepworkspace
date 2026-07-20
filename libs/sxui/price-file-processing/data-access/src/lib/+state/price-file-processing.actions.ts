import { PriceFileUploadPopupRequest } from '@hcworkspace/sxui/price-file-processing/model';
import { createAction, props } from '@ngrx/store';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';
import { Paginated } from '@hcworkspace/sxui/procurement-projects/model';

export const openPriceFileUploadPopUp = createAction(
  '[PriceFileProcessing/API] Open Price File Upload Popup',
  props<{ priceFileUploadPopupRequest: PriceFileUploadPopupRequest }>()
);

export const closePriceFileUploadPopUp = createAction(
  '[PriceFileProcessing/API] Close Price File Upload Popup',
  props<{ priceFileUploadPopupRequest: PriceFileUploadPopupRequest }>()
);

export const getMetrics = createAction(
  '[DistributorFiles/API] Get Metrics',
  props<{ pageNumber: number; pageSize: number }>()
);

export const getMetricsSuccess = createAction(
  '[DistributorFiles/API] Get Metrics Success',
  props<{ metrics: Paginated<MetricsResponseModel> }>()
);

export const getMetricsFailure = createAction(
  '[DistributorFiles/API] Get Metrics Failure',
  props<{
    errorMessage: string;
  }>()
);
