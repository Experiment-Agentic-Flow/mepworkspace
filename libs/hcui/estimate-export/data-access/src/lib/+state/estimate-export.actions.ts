import { Estimate } from "@hcworkspace/hcui/estimates/data-access";
import { Action } from "@ngrx/store";

export enum EstimateActionTypes{
  ReadExportEstimateTemplate = "[EstimateExport] ReadExportEstimateTemplate",
  ReadExportEstimateTemplateError = "[EstimateExport] ReadExportEstimateTemplateError",
  ExportEstimate = "[EstimateExport] ExportEstimate",
  ExportEstimateSuccess = "[EstimateExport] ExportEstimateSuccess",
  ExportEstimateError = "[EstimateExport] ExportEstimateError"
 }

 export class ReadExportEstimateTemplate implements Action {
  readonly type = EstimateActionTypes.ReadExportEstimateTemplate;
  constructor(public selectedEstimate: Estimate) {}
}

export class ExportEstimate implements Action {
  readonly type = EstimateActionTypes.ExportEstimate;
  constructor(public resource: Blob, public selectedEstimate: Estimate) {}
}

export class ExportEstimateSuccess implements Action {
  readonly type = EstimateActionTypes.ExportEstimateSuccess;
}

export class ExportEstimateError implements Action {
  readonly type = EstimateActionTypes.ExportEstimateError;
  constructor(public error: any) { }
}

export class ReadExportEstimateTemplateError implements Action {
  readonly type = EstimateActionTypes.ReadExportEstimateTemplateError;
  constructor(public error: any) { }
}

export type ExportEstimateAction =
ReadExportEstimateTemplate |
ReadExportEstimateTemplateError |
ExportEstimate |
ExportEstimateSuccess |
ExportEstimateError;

export const fromExportEstimateActions = {
  ReadExportEstimateTemplate,
  ReadExportEstimateTemplateError,
  ExportEstimate,
  ExportEstimateSuccess,
  ExportEstimateError
}
