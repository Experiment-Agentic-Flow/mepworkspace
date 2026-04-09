import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistPortalConstants } from "../../../settings/admin-assist-portal-constants";
import { ReportResults } from "../../models/admin-assist-service/responses/report-results.model";

const getAdminAssistState = createFeatureSelector<AdminAssistState>(AdminAssistPortalConstants.ADMIN_ASSIST_FEATURE_KEY);
const getCompanyDetail = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companyDetail);
const getDistributorSummary = createSelector(getAdminAssistState, (state: AdminAssistState) => state.distributorSummary);
const getCompanySearchRequest = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchRequest);
const getCompanySearchResults = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchResults);
const getReportResults = createSelector(getAdminAssistState, (state: AdminAssistState) => state.reportResults);
const getFormattedReportResult = createSelector(getReportResults, (report: ReportResults | null) => {
  if (!report?.resultSets) return [];

  return report.resultSets.map((resultSet) => {
    const fieldNames = resultSet.fields.map((f: any) => f.name);

    return resultSet.rows.map((row: any[]) => {
      const obj: any = {};
      for (let i = 0; i < fieldNames.length; i++) {
        obj[fieldNames[i]] = row[i];
      }
      return obj;
    });
  });
});

export const adminAssistQuery = {
  getCompanyDetail,
  getDistributorSummary,
  getCompanySearchRequest,
  getCompanySearchResults,
  getReportResults,
  getFormattedReportResult
};
