import { SearchDistributorBranches } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { IntegratedDistributorsFilters } from '../../models/admin-assist-service/responses/integrated-distributors-filter.model';
import { ReportResults } from '../../models/admin-assist-service/responses/report-results.model';
import * as AdminAssistActions from './admin-assist.actions';

export interface AdminAssistState {
  companyDetail: CompanyDetail | null;
  distributorSummary: DistributorSummary | null;
  companySearchRequest: SearchDistributorBranches | null;
  companySearchResults: CompanySearchResults<CompanySummary> | null;
  reportResults: ReportResults | null;
  integratedDistributorsFilters: IntegratedDistributorsFilters | null;
}

export const adminAssistInitialState: AdminAssistState = {
  companyDetail: null,
  distributorSummary: null,
  companySearchRequest: null,
  companySearchResults: null,
  reportResults: null,
  integratedDistributorsFilters: null,
};

export function adminAssistReducer(
  state = adminAssistInitialState,
  action: AdminAssistActions.AdminAssistActionsUnion
): AdminAssistState {
  switch (action.type) {
    case AdminAssistActions.AdminAssistActionTypes.ResetSearchResultsCache:
      return {
        ...state,
        companySearchResults: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.ResetSearchRequestCache:
      return {
        ...state,
        companySearchRequest: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.ResetDistributorSummaryCache:
      return {
        ...state,
        distributorSummary: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorSummarySuccess:
      return {
        ...state,
        distributorSummary: action.distributorSummary,
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadDistributorSummaryFailure:
      return {
        ...state,
        distributorSummary: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.ExtractReportSuccess:
      return {
        ...state,
        reportResults: action.reportResults,
      };

    case AdminAssistActions.AdminAssistActionTypes.ExtractReport:
    case AdminAssistActions.AdminAssistActionTypes.ExtractReportFailure:
      return {
        ...state,
        reportResults: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.FilterIntegratedDistributors:
      return {
        ...state,
        integratedDistributorsFilters: action.integratedDistributorsFilters,
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadCompanyDetailSuccess:
      return {
        ...state,
        companyDetail: action.companyDetail,
      };

    case AdminAssistActions.AdminAssistActionTypes.LoadCompanyDetail:
    case AdminAssistActions.AdminAssistActionTypes.LoadCompanyDetailFailure:
      return {
        ...state,
        companyDetail: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranches:
      return {
        ...state,
        companySearchRequest: action.request,
        companySearchResults: null,
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranchesSuccess:
      return {
        ...state,
        companySearchResults: action.companySearchResults,
      };

    case AdminAssistActions.AdminAssistActionTypes.SearchDistributorBranchesFailure:
      return {
        ...state,
        companySearchResults: null,
      };

    default:
      return state;
  }
}
