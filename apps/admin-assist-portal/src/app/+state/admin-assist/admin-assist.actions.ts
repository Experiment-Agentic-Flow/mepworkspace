import { Action } from '@ngrx/store';
import { DistributorSummary } from '../../models/admin-assist-service/responses/distributor-summary.model';
import { SearchDistributorBranches as SearchDistributorBranchesRequest } from '../../models/admin-assist-service/requests/search-distributor-branches.model';
import { CompanySearchResults } from '../../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../../models/admin-assist-service/responses/company-summary.model';
import { CompanyDetail } from '../../models/admin-assist-service/responses/company-detail.model';
import { ReportResults } from '../../models/admin-assist-service/responses/report-results.model';
import { ExtractReport as ExtractReportRequest } from '../../models/admin-assist-service/requests/extract-report.model';
import { IntegratedDistributorsFilters } from '../../models/admin-assist-service/responses/integrated-distributors-filter.model';

export enum AdminAssistActionTypes {
  ResetDistributorSummaryCache = '[Admin Assist] Reset Distributor Summary Cache',
  ResetSearchResultsCache = '[Admin Assist] Reset Search Results Cache',
  ResetSearchRequestCache = '[Admin Assist] Reset Search Request Cache',

  LoadDistributorSummary = '[Admin Assist] Load Distributor Summary',
  LoadDistributorSummarySuccess = '[Admin Assist] Load Distributor Summary Success',
  LoadDistributorSummaryFailure = '[Admin Assist] Load Distributor Summary Failure',

  ExtractReport = '[Admin Assist] Extract Report',
  ExtractReportSuccess = '[Admin Assist] Extract Report Success',
  ExtractReportFailure = '[Admin Assist] Extract Report Failure',

  FilterIntegratedDistributors = '[Admin Assist] Filter Integrated Distributors',

  LoadCompanyDetail = '[Admin Assist] Load Company Detail',
  LoadCompanyDetailSuccess = '[Admin Assist] Load Company Detail Success',
  LoadCompanyDetailFailure = '[Admin Assist] Load Company Detail Failure',

  SearchDistributorBranches = '[Admin Assist] Search Distributor Branches',
  SearchDistributorBranchesSuccess = '[Admin Assist] Search Distributor Branches Success',
  SearchDistributorBranchesFailure = '[Admin Assist] Search Distributor Branches Failure',
}

export class ResetDistributorSummaryCache implements Action {
  readonly type = AdminAssistActionTypes.ResetDistributorSummaryCache;
}

export class ResetSearchResultsCache implements Action {
  readonly type = AdminAssistActionTypes.ResetSearchResultsCache;
}

export class ResetSearchRequestCache implements Action {
  readonly type = AdminAssistActionTypes.ResetSearchRequestCache;
}

export class LoadDistributorSummary implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorSummary;
}

export class LoadDistributorSummarySuccess implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorSummarySuccess;
  constructor(public distributorSummary: DistributorSummary) {}
}

export class LoadDistributorSummaryFailure implements Action {
  readonly type = AdminAssistActionTypes.LoadDistributorSummaryFailure;
  constructor(public error: any) {}
}

export class ExtractReport implements Action {
  readonly type = AdminAssistActionTypes.ExtractReport;
  constructor(public request: ExtractReportRequest) {}
}

export class ExtractReportSuccess implements Action {
  readonly type = AdminAssistActionTypes.ExtractReportSuccess;
  constructor(public reportResults: ReportResults) {}
}

export class ExtractReportFailure implements Action {
  readonly type = AdminAssistActionTypes.ExtractReportFailure;
  constructor(public error: any) {}
}

export class FilterIntegratedDistributors implements Action {
  readonly type = AdminAssistActionTypes.FilterIntegratedDistributors;
  constructor(public integratedDistributorsFilters: IntegratedDistributorsFilters | null) {}
}

export class LoadCompanyDetail implements Action {
  readonly type = AdminAssistActionTypes.LoadCompanyDetail;
  constructor(public companyId: string) {}
}

export class LoadCompanyDetailSuccess implements Action {
  readonly type = AdminAssistActionTypes.LoadCompanyDetailSuccess;
  constructor(public companyDetail: CompanyDetail) {}
}

export class LoadCompanyDetailFailure implements Action {
  readonly type = AdminAssistActionTypes.LoadCompanyDetailFailure;
  constructor(public error: any) {}
}

export class SearchDistributorBranches implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranches;
  constructor(public request: SearchDistributorBranchesRequest) {}
}

export class SearchDistributorBranchesSuccess implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranchesSuccess;
  constructor(public companySearchResults: CompanySearchResults<CompanySummary>) {}
}

export class SearchDistributorBranchesFailure implements Action {
  readonly type = AdminAssistActionTypes.SearchDistributorBranchesFailure;
  constructor(public error: any) {}
}

export type AdminAssistActionsUnion =
  | ResetDistributorSummaryCache
  | ResetSearchResultsCache
  | ResetSearchRequestCache
  | LoadDistributorSummary
  | LoadDistributorSummarySuccess
  | LoadDistributorSummaryFailure
  | ExtractReport
  | ExtractReportSuccess
  | ExtractReportFailure
  | FilterIntegratedDistributors
  | LoadCompanyDetail
  | LoadCompanyDetailSuccess
  | LoadCompanyDetailFailure
  | SearchDistributorBranches
  | SearchDistributorBranchesSuccess
  | SearchDistributorBranchesFailure;
