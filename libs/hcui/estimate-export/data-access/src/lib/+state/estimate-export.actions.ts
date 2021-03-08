import { EstimateLineItem } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { PricedItem } from "@hcworkspace/hcui/summary/data-access";
import { createAction, props } from "@ngrx/store";

 export const ReadExportEstimateTemplate = createAction (
 "[EstimateExport] ReadExportEstimateTemplate",
  props<{ selectedEstimate: Estimate }> ()
)

export const ExportEstimate = createAction (
  "[EstimateExport] ExportEstimate",
  props<{ resource: Blob, selectedEstimate: Estimate, pricedItems?: PricedItem[], estimateLineItems?: EstimateLineItem[] }> ()
)

export const ExportEstimateSuccess = createAction (
  "[EstimateExport] ExportEstimateSuccess"
)
export const ExportEstimateError = createAction (
  "[EstimateExport] ExportEstimateError",
  props<{ error: any }> ()
)

export const ReadExportEstimateTemplateError = createAction (
  "[EstimateExport] ReadExportEstimateTemplateError",
  props<{ error: any }> ()
)

export const GetSummaryInfoV1 = createAction (
  "[EstimateExport] GetSummaryInfoV1",
  props<{ resource: Blob, selectedEstimate: Estimate }> ()
)

export const GetSummaryInfoV2 = createAction (
  "[EstimateExport] GetSummaryInfoV2",
  props<{ resource: Blob, selectedEstimate: Estimate }> ()
)
