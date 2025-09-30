import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { createAction, props } from '@ngrx/store';
import { Bom } from '../models/bom.model';
import { CloseoutQuoteResponse } from 'libs/hcui/closeout/data-access/src/lib/models/closeout-quote';

export const ReadExportEstimateTemplate = createAction(
  '[EstimateExport] ReadExportEstimateTemplate',
  props<{ selectedEstimate: Estimate }>()
);

export const ExportEstimate = createAction(
  '[EstimateExport] ExportEstimate',
  props<{ resource: Blob; selectedEstimate: Estimate; bomItems: Bom[] ; quotes: CloseoutQuoteResponse[] }>()
);

export const ExportEstimateSuccess = createAction('[EstimateExport] ExportEstimateSuccess');
export const ExportEstimateError = createAction('[EstimateExport] ExportEstimateError', props<{ error: any }>());

export const ReadExportEstimateTemplateError = createAction(
  '[EstimateExport] ReadExportEstimateTemplateError',
  props<{ error: any }>()
);

export const GetSummaryInfo = createAction(
  '[EstimateExport] GetSummaryInfo',
  props<{ resource: Blob; selectedEstimate: Estimate }>()
);
