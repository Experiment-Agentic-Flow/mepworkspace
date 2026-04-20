import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistPortalConstants } from "../../../settings/admin-assist-portal-constants";
import { ReportResults } from "../../models/admin-assist-service/responses/report-results.model";
import { IntegratedDistributor } from "../../models/admin-assist-service/responses/integrated-distributor.model";
import { ReportMapper } from "../../utils/report-mapper.util";

const getAdminAssistState = createFeatureSelector<AdminAssistState>(AdminAssistPortalConstants.ADMIN_ASSIST_FEATURE_KEY);
const getCompanyDetail = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companyDetail);
const getDistributorSummary = createSelector(getAdminAssistState, (state: AdminAssistState) => state.distributorSummary);
const getCompanySearchRequest = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchRequest);
const getCompanySearchResults = createSelector(getAdminAssistState, (state: AdminAssistState) => state.companySearchResults);
const getReportResults = createSelector(getAdminAssistState, (state: AdminAssistState) => state.reportResults);
const getIntegratedDistributorsResult = createSelector(getReportResults, (report: ReportResults | null) => ReportMapper.mapResult(report, IntegratedDistributor));

export const adminAssistQuery = {
  getCompanyDetail,
  getDistributorSummary,
  getCompanySearchRequest,
  getCompanySearchResults,
  getReportResults,
  getIntegratedDistributorsResult
};
