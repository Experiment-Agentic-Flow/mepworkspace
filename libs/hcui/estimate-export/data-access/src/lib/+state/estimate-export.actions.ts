import { Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { createAction, props } from "@ngrx/store";

 export const ReadExportEstimateTemplate = createAction (
 "[EstimateExport] ReadExportEstimateTemplate",
  props<{ selectedEstimate: Estimate }> ()
)

export const ExportEstimate = createAction (
  "[EstimateExport] ExportEstimate",
  props<{ resource: Blob, selectedEstimate: Estimate }> ()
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
