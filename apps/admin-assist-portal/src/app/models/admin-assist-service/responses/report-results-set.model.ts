import { ReportExtractField } from "./report-extract-field.model";

export interface ReportResultsSet {
  fields: Array<ReportExtractField>;
  rows: Array<Array<any>>;
}
